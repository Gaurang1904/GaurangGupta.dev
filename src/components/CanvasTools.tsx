import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { MusicPlayer } from "./MusicPlayer"
import { penStart, penMove, penEnd } from "./useUiSounds"

/*
  Toolbar tools: Pointer (V), Draw (P), Stamp (E), Send a message (C),
  zoom menu (+ / − / Shift+1 fit / Shift+0 100%). Esc returns to Pointer.
  Drawings and stamps live in an overlay over the page and scroll with it.
*/

export type Tool = "pointer" | "draw" | "stamp" | "xray"
type Point = [number, number]
type Stamp = { x: number; y: number; glyph: string; rot: number }

const STAMPS = ["✦", "★", "♥", "☺", "✿", "⚡"]
const MIN_ZOOM = 0.5
const MAX_ZOOM = 2
const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z * 100) / 100))

/* Zoom so the widest content on the canvas fits the visible width. */
function fitZoom(zoom: number) {
  const main = document.querySelector<HTMLElement>(".cv-main")!
  const canvas = document.querySelector<HTMLElement>(".cv-canvas")!
  const left = canvas.getBoundingClientRect().left
  let right = 0
  canvas.querySelectorAll<HTMLElement>(":scope > * , :scope > * > *").forEach((el) => {
    right = Math.max(right, el.getBoundingClientRect().right - left)
  })
  const natural = right / zoom + 100 // + breathing room on the right
  return clampZoom(main.clientWidth / natural)
}

export function useCanvasTools() {
  const [tool, setTool] = useState<Tool>("pointer")
  const [zoom, setZoom] = useState(1)
  const [strokes, setStrokes] = useState<Point[][]>([])
  const [stamps, setStamps] = useState<Stamp[]>([])
  const [zoomOpen, setZoomOpen] = useState(false)
  const [msgOpen, setMsgOpen] = useState(false)
  const [music, setMusic] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === "Escape") { setTool("pointer"); setZoomOpen(false); setMsgOpen(false); return }
      if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === "v") setTool("pointer")
      else if (k === "p") setTool("draw")
      else if (k === "e") setTool("stamp")
      else if (k === "x") setTool("xray")
      else if (k === "c") setMsgOpen(true)
      else if (k === "m") setMusic((m) => !m)
      else if (k === "+" || k === "=") setZoom((z) => clampZoom(z + 0.1))
      else if (k === "-" || k === "_") setZoom((z) => clampZoom(z - 0.1))
      else if (e.shiftKey && e.code === "Digit0") setZoom(1)
      else if (e.shiftKey && e.code === "Digit1") setZoom((z) => fitZoom(z))
      else return
      e.preventDefault()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return {
    tool, setTool, zoom, setZoom,
    strokes, setStrokes, stamps, setStamps,
    zoomOpen, setZoomOpen, msgOpen, setMsgOpen, music, setMusic,
    clear: () => { setStrokes([]); setStamps([]) },
  }
}
type Tools = ReturnType<typeof useCanvasTools>

const toPath = (pts: Point[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ")

/* Overlay covering the whole page inside .cv-main; only catches the pointer while Draw/Stamp is active. */
export function Ink({ t }: { t: Tools }) {
  const ref = useRef<SVGSVGElement>(null)
  const drawing = useRef(false)
  const active = t.tool === "draw" || t.tool === "stamp"

  const at = (e: React.PointerEvent): Point => {
    const r = ref.current!.getBoundingClientRect()
    return [Math.round(e.clientX - r.left), Math.round(e.clientY - r.top)]
  }

  return (
    <svg
      ref={ref}
      className={`cv-ink${active ? " on" : ""} tool-${t.tool}`}
      aria-hidden="true"
      onPointerDown={(e) => {
        e.preventDefault() // no text selection or native drag, which would cancel the stroke
        if (t.tool === "draw") {
          getSelection()?.removeAllRanges()
          e.currentTarget.setPointerCapture(e.pointerId)
          drawing.current = true
          penStart()
          t.setStrokes((s) => [...s, [at(e)]])
        } else if (t.tool === "stamp") {
          const [x, y] = at(e)
          t.setStamps((s) => [...s, { x, y, glyph: STAMPS[s.length % STAMPS.length], rot: Math.round(Math.random() * 40 - 20) }])
        }
      }}
      onPointerMove={(e) => {
        if (!drawing.current) return
        const p = at(e)
        penMove(p[0], p[1])
        t.setStrokes((s) => [...s.slice(0, -1), [...s[s.length - 1], p]])
      }}
      onPointerUp={() => { drawing.current = false; penEnd() }}
      onPointerCancel={() => { drawing.current = false; penEnd() }}
    >
      {t.strokes.map((pts, i) => <path key={i} d={toPath(pts)} />)}
      {t.stamps.map((s, i) => (
        <text key={i} x={s.x} y={s.y} transform={`rotate(${s.rot} ${s.x} ${s.y})`}>{s.glyph}</text>
      ))}
    </svg>
  )
}

function ToolButton({ label, keyHint, pressed, onClick, children, className = "" }: {
  label: string; keyHint?: string; pressed?: boolean; onClick: () => void; children: ReactNode; className?: string
}) {
  return (
    <button className={`cv-tool ${className}${pressed ? " on" : ""}`} onClick={onClick} aria-label={label} aria-pressed={pressed}>
      {children}
      <span className="cv-tip" role="tooltip">{label}{keyHint && <kbd>{keyHint}</kbd>}</span>
    </button>
  )
}

/* Line icons on a 24 grid, 1.5 stroke, round caps */
const svg = (d: string, size = 22) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)
const ICON = {
  pointer: "M5 3.75 19 10.4l-6.2 1.9-2.4 6.1z",
  draw: "M13.6 5.9 18.1 10.4 15 17.9 4 20l2.1-11zM4 20l6.4-6.4M12.5 12.9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM14.4 4.6l5 5",
  stamp: "M9.6 13.5v-2.3c0-1.1-1.6-2.3-1.6-4.2a4 4 0 0 1 8 0c0 1.9-1.6 3.1-1.6 4.2v2.3M4.75 13.5h14.5v3H4.75zM6.5 19.75h11",
  music: "M9 18V5.5l11-2V16M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM9 9.5l11-2",
  send: "M20.25 3.75 3.75 10l6.9 3.35 3.35 6.9zM20.25 3.75l-9.6 9.6",
  moon: "M20 14.6A8.25 8.25 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6z",
  sun: "M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0z",
  xray: "M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M9 9h6v6H9z",
  chevronDown: "M7 10l5 5 5-5",
  chevronUp: "M7 14l5-5 5 5",
  tools: "M4.5 4.5h5.5v5.5H4.5zM14 4.5h5.5v5.5H14zM4.5 14h5.5v5.5H4.5zM14 14h5.5v5.5H14z",
  close: "M6 6l12 12M18 6 6 18",
}
const MODES: Tool[] = ["pointer", "draw", "stamp", "xray"]

export function Toolbar({ t, theme, onToggle, onMenu }: { t: Tools; theme: "light" | "dark"; onToggle: () => void; onMenu: () => void }) {
  const zoomRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false) // phones only: the bar folds into one button

  // Close the zoom menu on any outside click
  useEffect(() => {
    if (!t.zoomOpen) return
    const close = (e: PointerEvent) => { if (!zoomRef.current?.contains(e.target as Node)) t.setZoomOpen(false) }
    window.addEventListener("pointerdown", close)
    return () => window.removeEventListener("pointerdown", close)
  }, [t.zoomOpen])

  const zoomTo = (z: number) => { t.setZoom(clampZoom(z)); t.setZoomOpen(false) }
  const hasInk = t.strokes.length > 0 || t.stamps.length > 0

  return (
    <div className={`cv-toolbar${open ? " open" : ""}`} role="toolbar" aria-label="Canvas tools">
      <button className="cv-tool cv-fold" onClick={() => setOpen((o) => !o)} aria-label={open ? "Close tools" : "Open tools"} aria-expanded={open}>
        {svg(open ? ICON.close : ICON.tools)}
      </button>
      <button className="cv-tool cv-menu" onClick={() => { onMenu(); setOpen(false) }} aria-label="Toggle pages panel">☰</button>
      <div className="cv-modes">
        {/* Sliding pill behind the active mode: 40px button + 2px gap per step (sideways, or down on phones) */}
        <span className="cv-pill" style={{ "--i": MODES.indexOf(t.tool) } as CSSProperties} />
        <ToolButton label="Pointer" keyHint="V" pressed={t.tool === "pointer"} onClick={() => t.setTool("pointer")}>
          {svg(ICON.pointer)}
        </ToolButton>
        <ToolButton label="Draw" keyHint="P" pressed={t.tool === "draw"} onClick={() => t.setTool("draw")}>
          {svg(ICON.draw)}
        </ToolButton>
        <ToolButton label="Stamp" keyHint="E" pressed={t.tool === "stamp"} onClick={() => t.setTool("stamp")}>
          {svg(ICON.stamp)}
        </ToolButton>
        <ToolButton label="X-ray" keyHint="X" pressed={t.tool === "xray"} onClick={() => t.setTool("xray")}>
          {svg(ICON.xray)}
        </ToolButton>
      </div>
      <ToolButton label="Music" keyHint="M" pressed={t.music} onClick={() => t.setMusic((m) => !m)}>
        {svg(ICON.music)}
      </ToolButton>
      <ToolButton label="Send a message" keyHint="C" pressed={t.msgOpen} onClick={() => t.setMsgOpen((o) => !o)}>
        {svg(ICON.send)}
      </ToolButton>

      {hasInk && <button className="cv-clear" onClick={t.clear}>Clear all</button>}

      <div className="cv-zoom-wrap" ref={zoomRef}>
        <button className="cv-zoom" onClick={() => t.setZoomOpen((o) => !o)} aria-haspopup="menu" aria-expanded={t.zoomOpen}>
          {Math.round(t.zoom * 100)}%<span className="cv-caret">{svg(t.zoomOpen ? ICON.chevronUp : ICON.chevronDown, 16)}</span>
        </button>
        {t.zoomOpen && (
          <div className="cv-pop cv-zoom-menu" role="menu">
            <button role="menuitem" onClick={() => zoomTo(t.zoom + 0.1)}>Zoom in <kbd>+</kbd></button>
            <button role="menuitem" onClick={() => zoomTo(t.zoom - 0.1)}>Zoom out <kbd>−</kbd></button>
            <hr />
            <button role="menuitem" onClick={() => zoomTo(fitZoom(t.zoom))}>Fit to width <kbd>Shift 1</kbd></button>
            <button role="menuitem" onClick={() => zoomTo(0.5)}>50%</button>
            <button role="menuitem" onClick={() => zoomTo(1)}>100% <kbd>Shift 0</kbd></button>
            <button role="menuitem" onClick={() => zoomTo(2)}>200%</button>
          </div>
        )}
      </div>

      <ToolButton label={theme === "dark" ? "Light mode" : "Dark mode"} onClick={onToggle}>
        {svg(theme === "dark" ? ICON.moon : ICON.sun, 18)}
      </ToolButton>

      {t.music && <MusicPlayer onClose={() => t.setMusic(false)} />}
      {t.msgOpen && <MessagePanel onClose={() => t.setMsgOpen(false)} />}
    </div>
  )
}

/* No backend: composes an email in the visitor's mail app with the message filled in. */
function MessagePanel({ onClose }: { onClose: () => void }) {
  const [from, setFrom] = useState("")
  const [text, setText] = useState("")
  const [needEmail, setNeedEmail] = useState(false)
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const form = useRef<HTMLFormElement>(null)
  const email = useRef<HTMLInputElement>(null)
  // Posts to Netlify Forms (form registered in index.html); Netlify emails it on
  const send = async () => {
    if (!text.trim() || status === "sending") return
    // A reply address is required; ask for it instead of sending
    if (!from.trim() || !email.current!.checkValidity()) {
      setNeedEmail(true)
      email.current!.focus()
      return
    }
    setStatus("sending")
    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ "form-name": "contact", email: from.trim(), message: text }).toString(),
      })
      if (!res.ok) throw new Error(String(res.status))
      setStatus("sent")
      setTimeout(onClose, 1600)
    } catch {
      setStatus("error")
    }
  }
  return (
    <form
      ref={form}
      className="cv-pop cv-msg"
      aria-label="New message"
      noValidate
      onSubmit={(e) => { e.preventDefault(); send() }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send() }
      }}
    >
      <div className="cv-msg-head">
        <span>New message</span>
        <button type="button" onClick={onClose} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
      <label className="cv-msg-from">
        <span>From</span>
        <input ref={email} type="email" placeholder="you@example.com" value={from} onChange={(e) => { setFrom(e.target.value); setNeedEmail(false) }} autoFocus />
      </label>
      <textarea placeholder="What are you working on?" value={text} onChange={(e) => setText(e.target.value)} aria-label="Message" />
      <div className="cv-msg-foot">
        {status === "sent" ? <span className="cv-msg-ok" role="status">Sent. I'll get back to you soon.</span>
          : status === "error" ? <span className="cv-msg-error" role="alert">Couldn't send. Try again in a bit.</span>
          : needEmail ? <span className="cv-msg-error" role="alert">Add your email so I can reply.</span>
          : <span className="cv-msg-hint"><kbd>Ctrl</kbd><kbd>↵</kbd> to send</span>}
        <button type="submit" className="cv-msg-send" disabled={!text.trim() || status === "sending" || status === "sent"}>
          {status === "sending" ? "Sending…" : status === "sent" ? "Sent" : "Send"}
        </button>
      </div>
    </form>
  )
}

/* ── X-ray: drag a box over the page; inside it the page turns into a wireframe ──
   images → crossed frames, text → one bar per real line, gaps between stacked blocks → hatched bands
   with their spacing. A click without dragging x-rays the element under the cursor. */

type Rect = { x: number; y: number; w: number; h: number }
type Shape =
  | { kind: "box"; r: Rect; label?: string }
  | { kind: "img"; r: Rect }
  | { kind: "line"; r: Rect }
  | { kind: "gap"; r: Rect; label: string }

const fmt = (n: number) => String(Math.round(n * 100) / 100)
const TEXT_BLOCKS = new Set(["P", "H1", "H2", "H3", "H4", "LI", "A", "BUTTON"])

function selectorOf(el: Element) {
  const parts: string[] = []
  for (let e: Element | null = el; e && !e.classList.contains("cv-canvas") && parts.length < 3; e = e.parentElement) {
    parts.unshift(e.id ? `#${e.id}` : e.classList[0] ? `${e.tagName.toLowerCase()}.${e.classList[0]}` : e.tagName.toLowerCase())
  }
  return parts.join(" > ")
}

const hits = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

/* Measure everything on the canvas that overlaps the region, in .cv-main coordinates. */
function scan(region: Rect): { shapes: Shape[]; blocks: { selector: string; size: string }[] } {
  const main = document.querySelector<HTMLElement>(".cv-main")!.getBoundingClientRect()
  const canvas = document.querySelector<HTMLElement>(".cv-canvas")!
  const rel = (r: DOMRect): Rect => ({ x: r.left - main.left, y: r.top - main.top, w: r.width, h: r.height })
  const shapes: Shape[] = []
  const blocks: { selector: string; size: string }[] = []

  canvas.querySelectorAll<HTMLElement>("*").forEach((el) => {
    const r = rel(el.getBoundingClientRect())
    if (!r.w || !r.h || !hits(r, region)) return

    if (el.tagName === "IMG") { shapes.push({ kind: "img", r }); return }

    // Text: one bar per rendered line of each direct text node
    el.childNodes.forEach((n) => {
      if (n.nodeType !== Node.TEXT_NODE || !n.textContent!.trim()) return
      const range = document.createRange()
      range.selectNodeContents(n)
      for (const lr of Array.from(range.getClientRects())) {
        const l = rel(lr)
        if (l.w > 1) shapes.push({ kind: "line", r: { x: l.x, y: l.y + l.h / 2 - 4, w: l.w, h: 8 } })
      }
    })

    if (TEXT_BLOCKS.has(el.tagName) || el.dataset.layer) {
      const label = `${fmt(r.w)} × ${fmt(r.h)}`
      shapes.push({ kind: "box", r, label })
      blocks.push({ selector: selectorOf(el), size: label })
    }

    // Spacing between vertically stacked children
    const kids = Array.from(el.children).map((k) => rel(k.getBoundingClientRect())).filter((k) => k.w && k.h).sort((a, b) => a.y - b.y)
    for (let i = 1; i < kids.length; i++) {
      const a = kids[i - 1], b = kids[i]
      const gap = b.y - (a.y + a.h)
      if (gap < 1) continue
      const x = Math.min(a.x, b.x), w = Math.max(a.x + a.w, b.x + b.w) - x
      const g: Rect = { x, y: a.y + a.h, w, h: gap }
      if (hits(g, region)) shapes.push({ kind: "gap", r: g, label: fmt(gap) })
    }
  })
  return { shapes, blocks }
}

export function XRay({ on }: { on: boolean }) {
  const layer = useRef<HTMLDivElement>(null)
  const [region, setRegion] = useState<Rect | null>(null)
  const [dragging, setDragging] = useState(false)
  const [copied, setCopied] = useState("")
  const [, redraw] = useState(0)
  // Active gesture: drawing a new box, or dragging one of its handles
  const gesture = useRef<
    | { mode: "new"; from: [number, number] }
    | { mode: "resize"; handle: string; from: [number, number]; base: Rect }
    | null
  >(null)

  useEffect(() => {
    setRegion(null)
    if (!on) return
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setRegion(null) }
    const resize = () => redraw((n) => n + 1)
    window.addEventListener("keydown", key)
    window.addEventListener("resize", resize)
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("resize", resize) }
  }, [on])

  if (!on) return null

  const at = (e: React.PointerEvent): [number, number] => {
    const r = layer.current!.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const fromPoints = ([x1, y1]: [number, number], [x2, y2]: [number, number]): Rect =>
    ({ x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) })

  // Re-measured on every render, so the wireframe follows the box live while drawing or resizing
  const { shapes, blocks } = region && region.w > 0 && region.h > 0 ? scan(region) : { shapes: [], blocks: [] }

  const resized = (g: { handle: string; from: [number, number]; base: Rect }, [px, py]: [number, number]): Rect => {
    const dx = px - g.from[0], dy = py - g.from[1]
    let { x, y, w, h } = g.base
    if (g.handle.includes("w")) { x += dx; w -= dx }
    if (g.handle.includes("e")) w += dx
    if (g.handle.includes("n")) { y += dy; h -= dy }
    if (g.handle.includes("s")) h += dy
    // Dragging past the opposite edge flips the box instead of going negative
    if (w < 0) { x += w; w = -w }
    if (h < 0) { y += h; h = -h }
    return { x, y, w, h }
  }

  return (
    <div
      ref={layer}
      className="cv-xray"
      onPointerDown={(e) => {
        const target = e.target as HTMLElement
        if (target.closest(".cv-xactions")) return
        e.currentTarget.setPointerCapture(e.pointerId)
        const p = at(e)
        const handle = target.closest<HTMLElement>(".cv-xh")?.dataset.h
        gesture.current = handle && region ? { mode: "resize", handle, from: p, base: region } : { mode: "new", from: p }
        setDragging(true)
        if (!handle) setRegion({ x: p[0], y: p[1], w: 0, h: 0 })
      }}
      onPointerMove={(e) => {
        const g = gesture.current
        if (!g) return
        setRegion(g.mode === "new" ? fromPoints(g.from, at(e)) : resized(g, at(e)))
      }}
      onPointerUp={(e) => {
        const g = gesture.current
        if (!g) return
        gesture.current = null
        setDragging(false)
        if (g.mode === "resize") return
        const r = fromPoints(g.from, at(e))
        if (r.w > 4 || r.h > 4) { setRegion(r); return }
        // Plain click: x-ray the element under the cursor
        layer.current!.style.pointerEvents = "none"
        const el = document.elementFromPoint(e.clientX, e.clientY)
        layer.current!.style.pointerEvents = ""
        const canvas = document.querySelector(".cv-canvas")!
        if (!el || el === canvas || !canvas.contains(el)) { setRegion(null); return }
        const lr = layer.current!.getBoundingClientRect(), er = el.getBoundingClientRect()
        setRegion({ x: er.left - lr.left, y: er.top - lr.top, w: er.width, h: er.height })
      }}
    >
      {region && (
        <div className="cv-xregion" style={{ left: region.x, top: region.y, width: region.w, height: region.h }}>
          {/* Wireframe, clipped to the region */}
          <div className="cv-xlens">
            {shapes.map((s, i) => (
              <div
                key={i}
                className={`cv-x-${s.kind}`}
                style={{ left: s.r.x - region.x, top: s.r.y - region.y, width: s.r.w, height: s.r.h }}
              >
                {"label" in s && s.label && <span>{s.label}</span>}
              </div>
            ))}
          </div>
          <span className="cv-xsize">{fmt(region.w)} × {fmt(region.h)}</span>
          {["nw", "n", "ne", "e", "se", "s", "sw", "w"].map((h) => <i key={h} data-h={h} className={`cv-xh ${h}`} />)}
          {!dragging && (
            <>
              <div className="cv-xactions">
                <button
                  onClick={() => {
                    const flash = (m: string) => { setCopied(m); setTimeout(() => setCopied(""), 1200) }
                    const data = JSON.stringify({ region: { width: fmt(region.w), height: fmt(region.h) }, elements: blocks }, null, 2)
                    navigator.clipboard ? navigator.clipboard.writeText(data).then(() => flash("Copied"), () => flash("Copy failed")) : flash("Copy failed")
                  }}
                >
                  {copied || "Copy"}
                </button>
                <button onClick={() => setRegion(null)} aria-label="Clear selection">✕</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
