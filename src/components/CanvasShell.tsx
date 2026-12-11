import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { NextPageScroll } from "./NextPageScroll"
import { Link, NavLink, useLocation } from "react-router-dom"
import { worksItems, experiences } from "../data/cms"
import { scrollToId } from "./SmoothScroll"
import { useCanvasTools, Ink, Toolbar, XRay } from "./CanvasTools"
import { useUiSounds } from "./useUiSounds"

/*
  Design-tool shell: Pages/Layers sidebar, ruler, floating toolbar.
  Layers = every [data-layer] element on the current page, rebuilt per route.
*/

interface Props {
  theme: "light" | "dark"
  onToggle: () => void
  children: ReactNode
}

type Layer = { id: string; label: string; depth: number }

/* Pages without explicit [data-layer] tags fall back to their headings. */
let layerSeq = 0 // ids stay unique even as elements come and go

function collectLayers(root: HTMLElement): Layer[] {
  let els = root.querySelectorAll<HTMLElement>("[data-layer]")
  const tagged = els.length > 0
  if (!tagged) els = root.querySelectorAll<HTMLElement>("h1, h2, h3")
  return Array.from(els).map((el) => {
    if (!el.id) el.id = `layer-${layerSeq++}`
    const label = tagged ? el.dataset.layer! : el.textContent!.trim().slice(0, 60)
    const depth = tagged ? Number(el.dataset.depth ?? 0) : el.tagName === "H3" ? 1 : 0
    return { id: el.id, label, depth }
  })
}

function useLayers() {
  const [layers, setLayers] = useState<Layer[]>([])
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".cv-canvas")!
    // ponytail: rescans on any canvas DOM change, throttled to one per frame
    let raf = 0
    const scan = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const next = collectLayers(root)
        setLayers((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
      })
    }
    const mo = new MutationObserver(scan)
    mo.observe(root, { childList: true, subtree: true })
    scan()
    return () => { mo.disconnect(); cancelAnimationFrame(raf) }
  }, [])
  return layers
}

/* Scroll-spy: the top-level layer whose section is currently at the top of the view. */
function useActiveLayer(layers: Layer[]) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const groups = layers.filter((l) => l.depth === 0)
    let raf = 0
    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const line = window.innerHeight * 0.35
        let current = groups[0]?.id ?? null
        for (const g of groups) {
          const el = document.getElementById(g.id)
          if (el && el.getBoundingClientRect().top <= line) current = g.id
        }
        setActive(current)
      })
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => { window.removeEventListener("scroll", update); cancelAnimationFrame(raf) }
  }, [layers])
  return active
}

/* 16px line icons, stroke = currentColor */
const ICONS = {
  home: "M4 10.5 12 4l8 6.5V20h-5v-6h-6v6H4z",
  folder: "M3 6.5h6l2 2h10V19H3z",
  file: "M6 3h8l4 4v14H6zM14 3v4h4",
  sparkle: "M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z",
  image: "M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M15.5 8.5h.01",
  text: "M6 5h12M12 5v14",
  briefcase: "M3 8h18v11H3zM9 8V5h6v3",
  panel: "M4 5h16v14H4zM9.5 5v14",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14",
  mail: "M3 6h18v12H3zM3 6l9 7 9-7",
  github: "M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.3c3-.3 6-1.5 6-6.5a5 5 0 0 0-1.4-3.5 4.6 4.6 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.4 12.4 0 0 0-6.5 0C6 1.4 4.9 1.7 4.9 1.7a4.6 4.6 0 0 0-.1 3.5A5 5 0 0 0 3.4 8.7c0 5 3 6.2 6 6.5a3 3 0 0 0-.9 2.3V21",
}
type IconName = keyof typeof ICONS

function Icon({ name }: { name: IconName }) {
  return (
    <svg className="cv-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}

const pages: { to: string; label: string; icon: IconName; depth: number; hash?: boolean }[] = [
  { to: "/", label: "Home", icon: "home", depth: 0 },
  { to: "/projects", label: "Projects", icon: "folder", depth: 0 },
  ...worksItems.map((w) => ({ to: `/${w.slug}`, label: w.title.split(" — ")[0], icon: "file" as IconName, depth: 1 })),
  { to: "/#experience", label: "Experience", icon: "briefcase", depth: 0, hash: true },
  ...experiences.map((e) => ({ to: `/experience/${e.slug}`, label: e.company, icon: "file" as IconName, depth: 1 })),
  { to: "/Playground", label: "Playground", icon: "sparkle", depth: 0 },
]

/* Top + left rulers, labelled every 100px. Left one spans the full page and scrolls with it. */
function Rulers() {
  const ref = useRef<HTMLDivElement>(null)
  const vref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  useEffect(() => {
    const main = ref.current!.parentElement!
    const ro = new ResizeObserver(() => setSize({ w: main.clientWidth, h: main.scrollHeight }))
    ro.observe(main)
    // Mouse marker: x from the canvas's left edge, y from the side ruler's top (both in ruler units)
    const move = (e: MouseEvent) =>
      setPos({
        x: Math.round(e.clientX - main.getBoundingClientRect().left),
        y: Math.round(e.clientY - vref.current!.getBoundingClientRect().top),
      })
    const leave = () => setPos(null)
    main.addEventListener("mousemove", move)
    main.addEventListener("mouseleave", leave)
    return () => {
      ro.disconnect()
      main.removeEventListener("mousemove", move)
      main.removeEventListener("mouseleave", leave)
    }
  }, [])
  const marks = (n: number) => Array.from({ length: Math.max(0, Math.floor(n / 100)) }, (_, i) => (i + 1) * 100)
  return (
    <>
      <div ref={ref} className="cv-ruler" aria-hidden="true">
        {marks(size.w).map((x) => <span key={x} style={{ left: x }}>{x}</span>)}
        {pos && <span className="cv-mark" style={{ left: pos.x }}>{pos.x}</span>}
      </div>
      <div ref={vref} className="cv-vruler" aria-hidden="true">
        {marks(size.h).map((y) => <span key={y} style={{ top: y }}>{y}</span>)}
        {pos && pos.y >= 0 && <span className="cv-mark" style={{ top: pos.y }}>{pos.y}</span>}
      </div>
    </>
  )
}

const SIDE_MIN = 160
const SIDE_MAX = 440
const SIDE_DEFAULT = 260
const stored = (k: string) => localStorage.getItem(`cv-side-${k}`)

/* Sidebar width (drag its right edge, double-click to reset) and open/closed, both remembered. */
function useSidebar() {
  const [width, setWidth] = useState(() => Number(stored("w")) || SIDE_DEFAULT)
  const [open, setOpen] = useState(() => stored("open") !== "0")
  const [resizing, setResizing] = useState(false)

  useEffect(() => { localStorage.setItem("cv-side-w", String(width)) }, [width])
  useEffect(() => { localStorage.setItem("cv-side-open", open ? "1" : "0") }, [open])

  const startResize = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const handle = e.currentTarget
    handle.setPointerCapture(e.pointerId)
    setResizing(true)
    let close = false
    const move = (ev: PointerEvent) => {
      close = ev.clientX < SIDE_MIN / 2 // drag well past the minimum to hide it
      setWidth(Math.round(Math.min(SIDE_MAX, Math.max(SIDE_MIN, ev.clientX))))
    }
    const up = () => {
      if (close) setOpen(false)
      setResizing(false)
      handle.removeEventListener("pointermove", move)
      handle.removeEventListener("pointerup", up)
    }
    handle.addEventListener("pointermove", move)
    handle.addEventListener("pointerup", up)
  }

  return { width, setWidth, open, setOpen, resizing, startResize }
}

export function CanvasShell({ theme, onToggle, children }: Props) {
  const { pathname } = useLocation()
  const layers = useLayers()
  const activeLayer = useActiveLayer(layers)
  const tools = useCanvasTools()
  useUiSounds()
  const [navOpen, setNavOpen] = useState(false)
  const side = useSidebar()

  useEffect(() => setNavOpen(false), [pathname])

  return (
    <div
      className={`cv-root tool-${tools.tool}${side.open ? "" : " side-closed"}${side.resizing ? " resizing" : ""}`}
      style={{ "--cv-side-w": `${side.width}px`, "--cv-offset": side.open ? `${side.width}px` : "0px" } as CSSProperties}
    >
      <aside className={`cv-side${navOpen ? " open" : ""}`}>
        <div className="cv-file">
          <span className="cv-trunc">Gaurang — Portfolio</span>
        </div>

        <div className="cv-panel-title">Pages</div>
        <ul className="cv-list">
          {pages.map((p) =>
            p.hash ? (
              <li key={p.to}>
                <Link to={p.to} className="cv-item" style={{ paddingLeft: 12 + p.depth * 16 }}>
                  <Icon name={p.icon} />
                  <span className="cv-trunc">{p.label}</span>
                </Link>
              </li>
            ) : (
              <li key={p.to}>
                <NavLink
                  to={p.to}
                  end
                  className={({ isActive }) => `cv-item${isActive ? " active" : ""}`}
                  style={{ paddingLeft: 12 + p.depth * 16 }}
                >
                  <Icon name={p.icon} />
                  <span className="cv-trunc">{p.label}</span>
                </NavLink>
              </li>
            )
          )}
        </ul>

        <div className="cv-panel-title">Layers</div>
        <ul className="cv-list cv-layers" data-lenis-prevent>
          {layers.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                className={`cv-item cv-layer${l.id === activeLayer ? " active" : ""}`}
                style={{ paddingLeft: 12 + l.depth * 16 }}
                onClick={(e) => {
                  e.preventDefault()
                  scrollToId(l.id)
                }}
              >
                <Icon name={l.depth ? "text" : /\.(png|jpe?g|webp)$/.test(l.label) ? "image" : "folder"} />
                <span className="cv-trunc">{l.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="cv-links">
          <a href="/cv.pdf" download className="cv-item"><Icon name="download" /><span className="cv-trunc">Download CV</span></a>
          <a href="mailto:gauranggupta192004@gmail.com" className="cv-item"><Icon name="mail" /><span className="cv-trunc">Email</span></a>
          <a href="https://github.com/Gaurang1904" target="_blank" rel="noreferrer" className="cv-item"><Icon name="github" /><span className="cv-trunc">GitHub</span></a>
        </div>

        <div
          className="cv-resize"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
          aria-valuenow={side.width}
          aria-valuemin={SIDE_MIN}
          aria-valuemax={SIDE_MAX}
          onPointerDown={side.startResize}
          onDoubleClick={() => side.setWidth(SIDE_DEFAULT)}
        />
      </aside>

      {!side.open && (
        <button className="cv-side-open" onClick={() => side.setOpen(true)} aria-label="Show sidebar" title="Show sidebar">
          <Icon name="panel" />
        </button>
      )}

      <div className="cv-main">
        <Rulers />
        <main className="cv-canvas" style={{ zoom: tools.zoom }}>
          {children}
          <NextPageScroll />
        </main>
        <Ink t={tools} />
        <XRay on={tools.tool === "xray"} />
      </div>

      {navOpen && <div className="cv-scrim" onClick={() => setNavOpen(false)} />}
      <Toolbar t={tools} theme={theme} onToggle={onToggle} onMenu={() => setNavOpen((o) => !o)} />

    </div>
  )
}
