import { useEffect, useRef } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "framer-motion"
import { worksItems, experiences } from "../data/cms"
import { holdScroll } from "./SmoothScroll"

/* Reading order, same as the sidebar: each page leads into the next one. */
const CHAIN: { to: string; label: string }[] = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects" },
  ...worksItems.map((w) => ({ to: `/${w.slug}`, label: w.title.split(" — ")[0] })),
  ...experiences.map((e) => ({ to: `/experience/${e.slug}`, label: e.company })),
  { to: "/Playground", label: "Playground" },
]

const PULL = 320 // px of extra scrolling past the bottom that opens the next page

/*
  Page ending: an empty screen where the page above fades out and a blurred
  hint sharpens. Reaching the bottom does nothing by itself; scrolling on past
  it (wheel, touch or keys) fills a small bar and then opens the next page.
*/
export function NextPageScroll() {
  const { pathname } = useLocation()
  const i = CHAIN.findIndex((p) => p.to.toLowerCase() === pathname.toLowerCase())
  const next = i >= 0 ? CHAIN[i + 1] : undefined
  return next ? <RunOut key={pathname} to={next.to} label={next.label} /> : null
}

function RunOut({ to, label }: { to: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const pull = useMotionValue(0) // 0..1 of PULL

  // 0 when the run-out's top enters the viewport bottom, 1 at the page bottom
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] })
  const blur = useTransform(scrollYProgress, [0.25, 0.95], ["blur(10px)", "blur(0px)"])
  const opacity = useTransform(scrollYProgress, [0.25, 0.95], [0.15, 1])
  const bar = useTransform(pull, (v) => `scaleX(${v})`)

  // Fade the page content above as the run-out takes over the screen
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const page = ref.current?.previousElementSibling as HTMLElement | null
    if (page) page.style.opacity = String(1 - Math.min(1, Math.max(0, (p - 0.2) / 0.6)) * 0.9)
    if (p < 0.98) pull.set(0)
  })

  useEffect(() => {
    const page = ref.current?.previousElementSibling as HTMLElement | null
    const atBottom = () => scrollYProgress.get() >= 0.98
    let done = false
    const add = (px: number) => {
      if (done || !atBottom()) return
      const v = Math.max(0, pull.get() + px / PULL)
      pull.set(Math.min(1, v))
      if (v >= 1) { done = true; holdScroll(); navigate(to) }
    }
    const onWheel = (e: WheelEvent) => add(e.deltaY)
    let y0 = 0
    const onTouchStart = (e: TouchEvent) => { y0 = e.touches[0].clientY }
    const onTouchMove = (e: TouchEvent) => { const y = e.touches[0].clientY; add((y0 - y) * 1.5); y0 = y }
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, [contenteditable]")) return
      if (["ArrowDown", "PageDown", " ", "End"].includes(e.key)) add(PULL / 2)
      if (["ArrowUp", "PageUp", "Home"].includes(e.key)) pull.set(0)
    }
    window.addEventListener("wheel", onWheel, { passive: true })
    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchmove", onTouchMove, { passive: true })
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("touchstart", onTouchStart)
      window.removeEventListener("touchmove", onTouchMove)
      window.removeEventListener("keydown", onKey)
      if (page) page.style.opacity = ""
    }
  }, [navigate, to, pull, scrollYProgress])

  return (
    <div ref={ref} className="next-page">
      <motion.div className="next-page-hint" style={{ filter: blur, opacity }}>
        <p>Keep scrolling to {label}</p>
        <span className="next-page-bar"><motion.span style={{ transform: bar }} /></span>
      </motion.div>
    </div>
  )
}
