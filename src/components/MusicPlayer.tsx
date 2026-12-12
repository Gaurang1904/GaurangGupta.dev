import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Snow } from "./Snow"

/* Floating vinyl player. Playback runs through YouTube's official IFrame Player API, so every
   visitor hears full songs, signed in or not. The YouTube player itself is kept invisible. */

// ponytail: picked by hand from official uploads; covers are album art from Spotify's CDN
const TRACKS = [
  { yt: "a5uQMwRMHcs", title: "Instant Crush", artist: "Daft Punk, Julian Casablancas", cover: "ab67616d00001e029b9b36b0e22870b9f542d937" },
  { yt: "MV_3Dpw-BRY", title: "Nightcall", artist: "Kavinsky", cover: "ab67616d00001e02d6d8c2eaa1f9031b62f7a3f7" },
  { yt: "TCd6PfxOy0Y", title: "Veridis Quo", artist: "Daft Punk", cover: "ab67616d00001e021e81bff9807a9e629fce5ade" },
  { yt: "K0HSD_i2DvA", title: "Around the World", artist: "Daft Punk", cover: "ab67616d00001e028ac778cc7d88779f74d33311" },
]

type YTPlayer = {
  playVideo: () => void
  pauseVideo: () => void
  loadVideoById: (id: string) => void
  getPlayerState: () => number
  destroy: () => void
}
type YTApi = { Player: new (el: HTMLElement, opts: object) => YTPlayer }

declare global {
  interface Window { YT?: YTApi; onYouTubeIframeAPIReady?: () => void }
}

const PLAYING = 1, ENDED = 0

let api: Promise<YTApi> | null = null
const loadApi = () =>
  (api ??= new Promise((resolve) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!)
    const s = document.createElement("script")
    s.src = "https://www.youtube.com/iframe_api"
    s.async = true
    document.body.appendChild(s)
  }))

// Filled + same-colour round stroke = soft rounded corners; bars are plain strokes
const ico = (d: string, round = true) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true"
    stroke={round ? "currentColor" : "none"} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
    <path d={d} />
  </svg>
)

export function MusicPlayer({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const host = useRef<HTMLDivElement>(null)
  const ctrl = useRef<YTPlayer | null>(null)
  const track = TRACKS[index]

  // Create the off-screen embed once; it starts the first track when ready.
  useEffect(() => {
    let dead = false
    const box = host.current!
    const mount = document.createElement("div")
    box.appendChild(mount)
    const next = () => setIndex((i) => (i + 1) % TRACKS.length)
    loadApi().then((YT) => {
      if (dead) return
      ctrl.current = new YT.Player(mount, {
        width: 200, height: 200, videoId: TRACKS[0].yt,
        playerVars: { autoplay: 1, controls: 0, playsinline: 1, rel: 0 },
        events: {
          onReady: (e: { target: YTPlayer }) => e.target.playVideo(),
          onStateChange: (e: { data: number }) => {
            setPlaying(e.data === PLAYING)
            if (e.data === ENDED) next()
          },
          // Video removed or embedding turned off by its owner: skip it
          onError: next,
        },
      })
    })
    return () => {
      dead = true
      ctrl.current?.destroy()
      ctrl.current = null
      box.replaceChildren()
    }
  }, [])

  // Prev / next / auto-advance load the new track
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    ctrl.current?.loadVideoById(TRACKS[index].yt) // starts playing on its own
  }, [index])

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [onClose])

  const go = (d: number) => setIndex((i) => (i + d + TRACKS.length) % TRACKS.length)

  // Portal: the toolbar's backdrop-filter would otherwise pin this fixed element inside the toolbar
  return createPortal(
    <>
    <Snow active={playing} />
    <div className={`cv-music${playing ? " playing" : ""}`} role="region" aria-label="Music player">
      <div className="cv-notes" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i><i>♬</i><i>♫</i><i>♪</i></div>
      <div className={`cv-vinyl${playing ? " spin" : ""}`}>
        <span style={{ backgroundImage: `url(https://i.scdn.co/image/${track.cover})` }} />
      </div>
      <div className="cv-music-card">
        <div className="cv-music-meta">
          <strong title={track.title}>{track.title}</strong>
          <span title={track.artist}>{track.artist}</span>
        </div>
        <div className="cv-music-ctrls">
          <button onClick={() => go(-1)} aria-label="Previous track">{ico("M6 6v12M18.5 6.5v11L10 12z")}</button>
          <button className="cv-music-play" onClick={() => {
            const c = ctrl.current
            if (c) c.getPlayerState() === PLAYING ? c.pauseVideo() : c.playVideo()
          }} aria-label={playing ? "Pause" : "Play"}>
            {ico(playing ? "M7.5 6h2.5v12H7.5zM14 6h2.5v12H14z" : "M7.5 5.8v12.4L18 12z")}
          </button>
          <button onClick={() => go(1)} aria-label="Next track">{ico("M18 6v12M5.5 6.5v11L14 12z")}</button>
          {/* Credit: opens the song on YouTube */}
          <a href={`https://www.youtube.com/watch?v=${track.yt}`} target="_blank" rel="noreferrer" aria-label="Open song on YouTube" title="Watch on YouTube">
            {ico("M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z", false)}
          </a>
        </div>
      </div>
      {/* The real YouTube player does the playback, kept invisible */}
      <div ref={host} className="cv-yt" aria-hidden="true" />
    </div>
    </>,
    document.body,
  )
}
