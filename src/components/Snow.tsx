import { useEffect, useRef } from "react"

/* Full-screen snowfall that piles up along the bottom edge while `active`.
   When paused, no new flakes spawn and the pile slowly melts. */

const COL = 4         // px width of one pile column
const MAX_FLAKES = 28
const MAX_PILE = 90   // px, tallest the drift may grow
const DIG = 30        // px radius the cursor clears through the drift
const MAX_PUFFS = 250

// Bits of drift the cursor knocks loose; they arc up and land back on the pile
type Puff = { x: number; y: number; vx: number; vy: number; amt: number }

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; rot: number; spin: number }

// Six-armed crystal: each arm is a spoke with a pair of small branches
const ARM = [0, 1, 2, 3, 4, 5].map((k) => (k * Math.PI) / 3)
function drawFlake(g: CanvasRenderingContext2D, f: Flake) {
  const b = f.r * 0.35
  for (const a of ARM) {
    const t = a + f.rot, cx = Math.cos(t), cy = Math.sin(t)
    g.moveTo(f.x, f.y)
    g.lineTo(f.x + cx * f.r, f.y + cy * f.r)
    const mx = f.x + cx * f.r * 0.55, my = f.y + cy * f.r * 0.55
    for (const s of [-0.8, 0.8]) {
      g.moveTo(mx, my)
      g.lineTo(mx + Math.cos(t + s) * b, my + Math.sin(t + s) * b)
    }
  }
}

export function Snow({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const on = useRef(active)
  on.current = active

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const cv = canvas.current!
    const g = cv.getContext("2d")!
    let W = 0, H = 0, pile = new Float32Array(0), raf = 0, frame = 0, color = "#fff"
    const flakes: Flake[] = []
    const puffs: Puff[] = []
    const mouse = { x: -1e4, y: -1e4, vx: 0, moved: false }
    const move = (e: PointerEvent) => { mouse.vx = mouse.x < -1e3 ? 0 : e.clientX - mouse.x; mouse.x = e.clientX; mouse.y = e.clientY; mouse.moved = true }
    const leave = () => { mouse.x = mouse.y = -1e4 }
    addEventListener("pointermove", move)
    document.addEventListener("pointerleave", leave)

    const resize = () => {
      const dpr = devicePixelRatio || 1
      W = innerWidth; H = innerHeight
      cv.width = W * dpr; cv.height = H * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      const old = pile
      pile = new Float32Array(Math.ceil(W / COL) + 1)
      pile.set(old.subarray(0, pile.length))
    }
    resize()
    addEventListener("resize", resize)

    const spawn = (y = -5): Flake => ({
      x: Math.random() * W, y, r: 3 + Math.random() * 4,
      vy: 0.12 + Math.random() * 0.18, sway: 0.1 + Math.random() * 0.25, phase: Math.random() * 6.28,
      rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.012,
    })

    const tick = () => {
      // ponytail: theme colour re-read twice a second, not per frame
      if (frame++ % 30 === 0) color = getComputedStyle(cv).getPropertyValue("--snow").trim() || "#fff"

      if (on.current && flakes.length < MAX_FLAKES && Math.random() < 0.035) flakes.push(spawn())
      if (!on.current) for (let i = 0; i < pile.length; i++) pile[i] *= 0.997 // melt

      g.clearRect(0, 0, W, H)
      g.fillStyle = g.strokeStyle = color
      g.lineWidth = 1.1
      g.lineCap = "round"
      g.beginPath()
      for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i]
        f.phase += 0.01
        f.rot += f.spin
        f.y += f.vy
        f.x += Math.sin(f.phase) * f.sway
        const c = Math.max(0, Math.min(pile.length - 1, Math.round(f.x / COL)))
        if (f.y + f.r >= H - pile[c]) {
          // Land: add to this column, a little to the neighbours
          const add = 1.2 + f.r * 0.35
          if (pile[c] < MAX_PILE) {
            pile[c] += add
            if (c > 0) pile[c - 1] += add * 0.4
            if (c < pile.length - 1) pile[c + 1] += add * 0.4
          }
          flakes.splice(i, 1)
          continue
        }
        if (f.x < -10 || f.x > W + 10) { flakes.splice(i, 1); continue }
        drawFlake(g, f)
      }
      g.stroke()

      // Cursor digs through the drift: lower every column under a circle around it,
      // and throw what was removed back up as puffs
      // Only a moving cursor digs; a parked one would keep pumping refilled snow into puffs
      if (mouse.moved && mouse.y > H - MAX_PILE - DIG) {
        const c0 = Math.max(0, Math.floor((mouse.x - DIG) / COL)), c1 = Math.min(pile.length - 1, Math.ceil((mouse.x + DIG) / COL))
        for (let c = c0; c <= c1; c++) {
          const dx = c * COL - mouse.x
          const floor = H - mouse.y - Math.sqrt(Math.max(0, DIG * DIG - dx * dx))
          const cut = pile[c] - Math.max(0, floor)
          if (cut <= 0.5) continue
          pile[c] -= cut
          const side = dx < 0 ? -1 : 1
          // Split big cuts into a few small puffs so they land as a spread, not a spike
          const n = Math.min(4, Math.ceil(cut / 3))
          if (puffs.length + n <= MAX_PUFFS) for (let k = 0; k < n; k++) puffs.push({
            x: c * COL, y: H - pile[c] - 2, amt: cut / n,
            vx: side * (0.5 + Math.random() * 1.8) + mouse.vx * 0.15,
            vy: -(1 + Math.random() * 2.5),
          })
          else pile[Math.max(0, Math.min(pile.length - 1, c + side * Math.ceil(DIG / COL)))] += cut // too busy: shove aside
        }
        mouse.vx *= 0.8
      }
      mouse.moved = false

      // Puffs fly, then rejoin the pile wherever they come down
      g.beginPath()
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i]
        p.vy += 0.12
        p.x += p.vx
        p.y += p.vy
        const c = Math.max(0, Math.min(pile.length - 1, Math.round(p.x / COL)))
        if (p.vy > 0 && p.y >= H - pile[c]) {
          pile[c] += p.amt * 0.5
          pile[Math.max(0, c - 1)] += p.amt * 0.25
          pile[Math.min(pile.length - 1, c + 1)] += p.amt * 0.25
          for (let k = c - 1; k <= c + 1; k++) if (pile[k] > MAX_PILE) pile[k] = MAX_PILE
          puffs.splice(i, 1)
          continue
        }
        const r = Math.min(3, 0.8 + p.amt * 0.3)
        g.moveTo(p.x + r, p.y)
        g.arc(p.x, p.y, r, 0, 6.283)
      }
      g.fill()

      // Settle: snow slides off slopes steeper than ~1.5px per column, so the drift stays rounded
      for (let i = 0; i < pile.length - 1; i++) {
        const d = pile[i] - pile[i + 1]
        if (Math.abs(d) > 1.5) { const m = d * 0.25; pile[i] -= m; pile[i + 1] += m }
      }

      // Drift along the bottom
      g.beginPath()
      g.moveTo(0, H)
      for (let i = 0; i < pile.length; i++) g.lineTo(i * COL, H - pile[i])
      g.lineTo(W, H)
      g.closePath()
      g.fill()

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener("resize", resize)
      removeEventListener("pointermove", move)
      document.removeEventListener("pointerleave", leave)
    }
  }, [])

  return <canvas ref={canvas} className="cv-snow" aria-hidden="true" />
}
