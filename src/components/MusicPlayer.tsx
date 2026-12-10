import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

/* Floating vinyl player streaming the "Portfolio" Spotify playlist through Spotify's official
   iFrame API. Visitors signed in to Spotify hear full songs; everyone else gets 30s previews. */

const PLAYLIST_URL = "https://open.spotify.com/playlist/208zG92Lo5zFtPf8KZaTZU"

// ponytail: copied from the playlist by hand; re-copy when the playlist changes
// (the embed API has no track-list or next/previous calls, so the order lives here)
const TRACKS = [
  { id: "2cGxRwrMyEAp8dEbuZaVv6", title: "Instant Crush", artist: "Daft Punk, Julian Casablancas", cover: "ab67616d00001e029b9b36b0e22870b9f542d937" },
  { id: "0U0ldCRmgCqhVvD6ksG63j", title: "Nightcall", artist: "Kavinsky", cover: "ab67616d00001e02d6d8c2eaa1f9031b62f7a3f7" },
  { id: "2LD2gT7gwAurzdQDQtILds", title: "Veridis Quo", artist: "Daft Punk", cover: "ab67616d00001e021e81bff9807a9e629fce5ade" },
  { id: "1pKYYY0dkg23sQQXi0Q5zN", title: "Around the World", artist: "Daft Punk", cover: "ab67616d00001e028ac778cc7d88779f74d33311" },
]

type Controller = {
  loadUri: (uri: string) => void
  play: () => void
  togglePlay: () => void
  destroy: () => void
  addListener: (event: string, cb: (e: { data: { isPaused: boolean; position: number; duration: number } }) => void) => void
}
type SpotifyApi = { createController: (el: HTMLElement, opts: object, cb: (c: Controller) => void) => void }

declare global {
  interface Window { onSpotifyIframeApiReady?: (api: SpotifyApi) => void }
}

let api: Promise<SpotifyApi> | null = null
const loadApi = () =>
  (api ??= new Promise((resolve) => {
    window.onSpotifyIframeApiReady = resolve
    const s = document.createElement("script")
    s.src = "https://open.spotify.com/embed/iframe-api/v1"
    s.async = true
    document.body.appendChild(s)
  }))

// Filled + same-colour round stroke = soft rounded corners; bars are plain strokes
const ico = (d: string, round = true) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
    stroke={round ? "currentColor" : "none"} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
    <path d={d} />
  </svg>
)

export function MusicPlayer({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const host = useRef<HTMLDivElement>(null)
  const ctrl = useRef<Controller | null>(null)
  const track = TRACKS[index]

  // Create the off-screen embed once; it starts the first track when ready.
  useEffect(() => {
    let dead = false
    const box = host.current!
    const mount = document.createElement("div")
    box.appendChild(mount)
    loadApi().then((spotify) => {
      if (dead) return
      spotify.createController(mount, { uri: `spotify:track:${TRACKS[0].id}`, width: 300, height: 80 }, (c) => {
        if (dead) return c.destroy()
        ctrl.current = c
        c.addListener("ready", () => c.play())
        c.addListener("playback_update", ({ data }) => {
          setPlaying(!data.isPaused)
          // Song (or 30s preview) finished: move on
          if (data.duration > 0 && data.position >= data.duration - 400) setIndex((i) => (i + 1) % TRACKS.length)
        })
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
    const c = ctrl.current
    if (!c) return
    c.loadUri(`spotify:track:${TRACKS[index].id}`)
    c.play()
  }, [index])

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [onClose])

  const go = (d: number) => setIndex((i) => (i + d + TRACKS.length) % TRACKS.length)

  // Portal: the toolbar's backdrop-filter would otherwise pin this fixed element inside the toolbar
  return createPortal(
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
          <button className="cv-music-play" onClick={() => ctrl.current?.togglePlay()} aria-label={playing ? "Pause" : "Play"}>
            {ico(playing ? "M7.5 6h2.5v12H7.5zM14 6h2.5v12H14z" : "M7.5 5.8v12.4L18 12z")}
          </button>
          <button onClick={() => go(1)} aria-label="Next track">{ico("M18 6v12M5.5 6.5v11L14 12z")}</button>
          {/* Spotify credit; the embed API has no volume control, so this takes the mute button's place */}
          <a href={PLAYLIST_URL} target="_blank" rel="noreferrer" aria-label="Open playlist on Spotify" title="Listen on Spotify">
            {ico("M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.6 14.4a.6.6 0 0 1-.86.2c-2.35-1.44-5.3-1.76-8.79-.96a.62.62 0 1 1-.28-1.21c3.8-.87 7.07-.5 9.7 1.11.3.18.4.57.23.86zm1.22-2.72a.78.78 0 0 1-1.07.26c-2.69-1.65-6.79-2.13-9.97-1.17a.78.78 0 1 1-.45-1.49c3.63-1.1 8.15-.57 11.24 1.33.37.23.48.71.25 1.07zm.1-2.83C14.7 8.94 9.37 8.76 6.3 9.7a.94.94 0 1 1-.54-1.8c3.53-1.07 9.4-.86 13.1 1.33a.94.94 0 0 1-.95 1.62z", false)}
          </a>
        </div>
      </div>
      {/* The real Spotify embed does the playback, kept off-screen */}
      <div ref={host} className="cv-spotify" aria-hidden="true" />
    </div>,
    document.body,
  )
}
