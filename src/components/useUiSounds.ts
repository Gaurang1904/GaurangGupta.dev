import { useEffect } from "react"

/* Tiny synthesized UI sounds: a soft tick when hovering anything clickable, a tap on press,
   and a two-note chirp for panels: rising when something opens, falling when it closes. No audio files. Browsers only allow audio after the first click,
   so hover ticks start once the visitor has clicked something. */

const CLICKABLE = "a, button, [role='menuitem'], [role='button'], summary, label"

let ctx: AudioContext | null = null

function blip(freq: number, len: number, gain: number, delay = 0, slide = 0.6) {
  if (!ctx || ctx.state !== "running") return
  const t = ctx.currentTime + delay
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = "sine"
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(freq * slide, t + len)
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + len)
}

export function useUiSounds() {
  useEffect(() => {
    let last: Element | null = null
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const el = (e.target as Element).closest?.(CLICKABLE) ?? null
      if (el && el !== last) blip(1800, 0.03, 0.025)
      last = el
    }
    const down = (e: PointerEvent) => {
      ctx ??= new AudioContext()
      if (ctx.state === "suspended") ctx.resume()
      const el = (e.target as Element).closest?.(CLICKABLE)
      if (!el) return
      // Panel toggles (music, message, zoom) and close buttons get open/close chirps
      const toggle = !el.closest(".cv-modes") && (el.hasAttribute("aria-expanded") || el.hasAttribute("aria-pressed"))
      const isOpen = el.getAttribute("aria-expanded") === "true" || el.getAttribute("aria-pressed") === "true"
      const closer = /^(Close|Deselect|Clear selection)$/.test(el.getAttribute("aria-label") ?? "")
      if (closer || (toggle && isOpen)) {
        blip(880, 0.07, 0.05, 0, 0.9)
        blip(560, 0.09, 0.05, 0.06, 0.9) // high → low
      } else if (toggle) {
        blip(560, 0.07, 0.05, 0, 1.1)
        blip(880, 0.09, 0.05, 0.06, 1.1) // low → high
      } else blip(700, 0.06, 0.06)
    }
    window.addEventListener("pointerover", over)
    window.addEventListener("pointerdown", down)
    return () => {
      window.removeEventListener("pointerover", over)
      window.removeEventListener("pointerdown", down)
    }
  }, [])
}

/* Pencil scratch while drawing: looping filtered noise whose loudness follows pointer speed. */
let pen: { gain: GainNode; src: AudioBufferSourceNode } | null = null
let lastPos: [number, number, number] | null = null

export function penStart() {
  if (pen) return
  // Runs inside the pointerdown, so the very first stroke on the page may unlock audio itself
  ctx ??= new AudioContext()
  if (ctx.state === "suspended") ctx.resume()
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const src = ctx.createBufferSource()
  src.buffer = buf
  src.loop = true
  const band = ctx.createBiquadFilter()
  band.type = "bandpass"
  band.frequency.value = 3200
  band.Q.value = 0.8
  const gain = ctx.createGain()
  gain.gain.value = 0
  src.connect(band).connect(gain).connect(ctx.destination)
  src.start()
  pen = { gain, src }
  lastPos = null
}

export function penMove(x: number, y: number) {
  if (!pen || !ctx) return
  const now = performance.now()
  if (lastPos) {
    const [px, py, pt] = lastPos
    const speed = Math.hypot(x - px, y - py) / Math.max(1, now - pt) // px per ms
    const g = pen.gain.gain, t = ctx.currentTime
    g.cancelScheduledValues(t)
    g.setTargetAtTime(Math.min(0.09, speed * 0.05), t, 0.03)
    g.setTargetAtTime(0, t + 0.08, 0.05) // fades out if the pen stops moving but stays down
  }
  lastPos = [x, y, now]
}

export function penEnd() {
  if (!pen || !ctx) return
  const { gain, src } = pen
  gain.gain.setTargetAtTime(0, ctx.currentTime, 0.03)
  src.stop(ctx.currentTime + 0.15)
  pen = null
}
