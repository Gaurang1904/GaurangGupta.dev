// AuraChat.tsx: live voice call with Gaurang's AI clone (LiveKit agent in voice-agent/).
import { useEffect, useRef, useState } from "react"
import type { Room } from "livekit-client"

type Line = { id: string; who: "you" | "clone"; text: string }
type Status = "idle" | "connecting" | "live" | "ended" | "offline"

export function AuraChat() {
  const [status, setStatus] = useState<Status>("idle")
  const [speaking, setSpeaking] = useState(false)
  const [lines, setLines] = useState<Line[]>([])
  const [error, setError] = useState<string | null>(null)
  const roomRef = useRef<Room | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => () => { roomRef.current?.disconnect() }, []) // hang up when panel closes

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
  }, [lines])

  async function call() {
    setError(null)
    setLines([])
    setStatus("connecting")
    try {
      const res = await fetch("/api/voice-token", { method: "POST" })
      if (res.status === 503) return setStatus("offline")
      if (!res.ok) throw new Error(`Couldn't start the call (${res.status})`)
      const { url, token } = await res.json()

      const { Room, RoomEvent, Track } = await import("livekit-client") // ~400 kB, load only on call
      const room = new Room()
      roomRef.current = room
      room
        .on(RoomEvent.TrackSubscribed, (track) => {
          if (track.kind === Track.Kind.Audio) document.body.appendChild(track.attach())
        })
        .on(RoomEvent.TrackUnsubscribed, (track) => track.detach().forEach((el) => el.remove()))
        .on(RoomEvent.ActiveSpeakersChanged, (ps) => setSpeaking(ps.some((p) => p !== room.localParticipant)))
        .on(RoomEvent.ParticipantDisconnected, () => room.disconnect()) // agent left = call over
        .on(RoomEvent.Disconnected, () => { setStatus("ended"); setSpeaking(false) })

      // Agent publishes transcripts of both sides as text streams. The clone's reply streams
      // word by word; your speech arrives as repeated partial streams of one segment. Upsert by segment.
      room.registerTextStreamHandler("lk.transcription", async (reader, from) => {
        const id = reader.info.attributes?.["lk.segment_id"] ?? reader.info.id
        const who = from.identity === room.localParticipant.identity ? "you" : "clone"
        let text = ""
        for await (const chunk of reader) {
          text += chunk
          const t = text.trim()
          if (!t) continue
          setLines((l) => {
            const i = l.findIndex((x) => x.id === id)
            return i < 0 ? [...l, { id, who, text: t }] : l.map((x, j) => (j === i ? { ...x, text: t } : x))
          })
        }
      })

      await room.connect(url, token)
      await room.localParticipant.setMicrophoneEnabled(true)
      setStatus("live")
    } catch (e) {
      roomRef.current?.disconnect()
      setStatus("idle")
      setError(e instanceof Error && e.name === "NotAllowedError"
        ? "Mic access is needed to talk to me."
        : e instanceof Error ? e.message : "Something went wrong")
    }
  }

  if (status === "offline") {
    return (
      <div className="aura-chat aura-chat--offline">
        <div className="aura-offline">
          <p className="aura-offline-title">My AI clone is resting ⚡</p>
          <p>It's offline right now.</p>
          <p className="aura-offline-cta">
            Reach Gaurang at{" "}
            <a href="mailto:gauranggupta192004@gmail.com">gauranggupta192004@gmail.com</a>.
          </p>
        </div>
      </div>
    )
  }

  const live = status === "live"
  return (
    <div className="aura-chat">
      <div className="aura-messages" ref={listRef} data-lenis-prevent aria-live="polite">
        {lines.length === 0 && (
          <div className="aura-empty">
            {live
              ? speaking ? "Speaking…" : "Listening… say hi."
              : "Talk to my AI clone. Ask about my work, projects or stack. It's an AI, not me, and it only knows what's on this site. Calls end after 5 minutes and aren't recorded."}
          </div>
        )}
        {lines.map((l) => (
          <div key={l.id} className={`aura-msg aura-msg--${l.who === "you" ? "user" : "assistant"}`}>
            <p>{l.text}</p>
          </div>
        ))}
        {error && <p className="aura-error">{error}</p>}
      </div>

      <div className="aura-input">
        {live && <span className={`aura-dot${speaking ? " on" : ""}`} aria-hidden="true" />}
        <button
          type="button"
          onClick={() => (live ? roomRef.current?.disconnect() : call())}
          disabled={status === "connecting"}
          style={{ flex: 1 }}
        >
          {status === "connecting" ? "Connecting…" : live ? "End call" : status === "ended" ? "Call again" : "Talk to my AI"}
        </button>
      </div>
    </div>
  )
}
