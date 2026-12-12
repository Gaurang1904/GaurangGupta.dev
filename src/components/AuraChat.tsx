// AuraChat.tsx: live voice call with Gaurang's AI clone (LiveKit agent in voice-agent/).
// Reads from the call: agent presence + state (lk.agent.state), transcript text streams
// (lk.transcription, with interim flag), and the agent's audio level for the Aura visualizer.
import { useEffect, useRef, useState } from "react"
import type { Room, RemoteParticipant } from "livekit-client"
import { AgentAudioVisualizerAura } from "./agents-ui/agent-audio-visualizer-aura"

type Line = { id: string; who: "you" | "clone"; text: string; final: boolean }
type Phase = "idle" | "connecting" | "waking" | "live" | "offline"
type AgentState = "initializing" | "listening" | "thinking" | "speaking"

const CALL_LIMIT_S = 5 * 60 // matches MAX_CALL_SECONDS in voice-agent/agent.py
const WAKE_S = 20 // expected cold start shown as a countdown
const JOIN_TIMEOUT_MS = 25_000
const HINTS = ["What did you build at KGF Developers?", "How does FluxLLM pick a model?", "Are you open to remote roles?"]
const STATE_LABEL: Record<AgentState, string> = {
  initializing: "Connecting",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

export function AuraChat() {
  const [phase, setPhase] = useState<Phase>("idle")
  const [agentState, setAgentState] = useState<AgentState>("initializing")
  const [lines, setLines] = useState<Line[]>([])
  const [error, setError] = useState<string | null>(null)
  const [muted, setMuted] = useState(false)
  const [ended, setEnded] = useState(false)
  const [tick, setTick] = useState(0) // seconds since current phase started
  const roomRef = useRef<Room | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)

  useEffect(() => () => { roomRef.current?.disconnect() }, []) // hang up when panel closes

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
  }, [lines])

  // one clock for both the wake countdown and the call timer
  useEffect(() => {
    if (phase !== "waking" && phase !== "live") return
    setTick(0)
    const id = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [phase])

  async function call() {
    setError(null)
    setLines([])
    setEnded(false)
    setMuted(false)
    setAgentState("initializing")
    setPhase("connecting")
    let joinTimer = 0
    try {
      const res = await fetch("/api/voice-token", { method: "POST" })
      if (res.status === 503) return setPhase("offline")
      if (!res.ok) throw new Error(`Couldn't start the call (${res.status})`)
      const { url, token } = await res.json()

      const { Room, RoomEvent, Track, ParticipantKind } = await import("livekit-client") // ~170 kB gz, load only on call
      const room = new Room()
      roomRef.current = room

      const onAgent = (p: RemoteParticipant) => {
        if (p.kind !== ParticipantKind.AGENT) return
        clearTimeout(joinTimer)
        setAgentState((p.attributes["lk.agent.state"] as AgentState) ?? "initializing")
        setPhase("live")
      }

      room
        .on(RoomEvent.ParticipantConnected, onAgent)
        .on(RoomEvent.ParticipantAttributesChanged, (_changed, p) => {
          if (p.isAgent) setAgentState((p.attributes["lk.agent.state"] as AgentState) ?? "initializing")
        })
        .on(RoomEvent.TrackSubscribed, (track) => {
          if (track.kind !== Track.Kind.Audio) return
          document.body.appendChild(track.attach())
          const ctx = new AudioContext()
          const analyser = ctx.createAnalyser()
          analyser.fftSize = 512
          analyser.smoothingTimeConstant = 0.55 // same as LiveKit's useTrackVolume
          ctx.createMediaStreamSource(new MediaStream([track.mediaStreamTrack])).connect(analyser)
          analyserRef.current = analyser
        })
        .on(RoomEvent.TrackUnsubscribed, (track) => track.detach().forEach((el) => el.remove()))
        .on(RoomEvent.ParticipantDisconnected, (p) => { if (p.isAgent) room.disconnect() }) // agent left = call over
        .on(RoomEvent.Disconnected, () => {
          clearTimeout(joinTimer)
          ;(analyserRef.current?.context as AudioContext | undefined)?.close()
          analyserRef.current = null
          setPhase("idle")
          setEnded(true)
        })

      // Clone's reply streams word by word; your speech arrives as repeated partial
      // streams of one segment. Upsert by segment id.
      room.registerTextStreamHandler("lk.transcription", async (reader, from) => {
        const id = reader.info.attributes?.["lk.segment_id"] ?? reader.info.id
        const who = from.identity === room.localParticipant.identity ? "you" : "clone"
        const final = reader.info.attributes?.["lk.transcription_final"] !== "false"
        let text = ""
        for await (const chunk of reader) {
          text += chunk
          const t = text.trim()
          if (!t) continue
          setLines((l) => {
            const i = l.findIndex((x) => x.id === id)
            const line = { id, who, text: t, final } as Line
            return i < 0 ? [...l, line] : l.map((x, j) => (j === i ? line : x))
          })
        }
      })

      await room.connect(url, token)
      await room.localParticipant.setMicrophoneEnabled(true)
      setPhase("waking")
      joinTimer = window.setTimeout(() => {
        setError("My AI clone didn't pick up. Please try again in a minute.")
        room.disconnect()
      }, JOIN_TIMEOUT_MS)
      room.remoteParticipants.forEach(onAgent) // agent may already be in the room
    } catch (e) {
      clearTimeout(joinTimer)
      roomRef.current?.disconnect()
      setPhase("idle")
      setError(e instanceof Error && e.name === "NotAllowedError"
        ? "Mic access is needed to talk to me."
        : e instanceof Error ? e.message : "Something went wrong")
    }
  }

  async function toggleMute() {
    const lp = roomRef.current?.localParticipant
    if (!lp) return
    await lp.setMicrophoneEnabled(muted)
    setMuted(!muted)
  }

  if (phase === "offline") {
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

  const inCall = phase !== "idle"
  const wakeLeft = Math.max(0, WAKE_S - tick)

  return (
    <div className="aura-chat clone">
      <CloneAura
        state={phase === "live" ? agentState : phase === "idle" ? "idle" : "connecting"}
        analyser={analyserRef}
      />
      <span className="clone-stack">LiveKit · Deepgram · Groq gpt-oss</span>
      <h3 className="clone-title">Talk to my AI clone</h3>
      <p className="clone-sub">Ask about my projects, experience or stack. It only knows what's on this site.</p>

      {phase === "waking" || phase === "connecting" ? (
        <span className="clone-pill"><i className="clone-led wake" />{phase === "connecting" ? "Dialling…" : "Waking up my AI…"}</span>
      ) : phase === "live" ? (
        <span className="clone-pill">
          <i className="clone-led live" />
          <b>{STATE_LABEL[agentState]}</b>
          <span className="clone-clock">· {fmt(Math.min(tick, CALL_LIMIT_S))} / {fmt(CALL_LIMIT_S)}</span>
        </span>
      ) : null}

      {phase === "waking" && (
        <div className="clone-wake" aria-live="polite">
          <span className="clone-count">{wakeLeft || "…"}</span>
          <span>{wakeLeft ? "seconds · the agent spins up on demand" : "Almost there…"}</span>
        </div>
      )}


      {lines.length > 0 ? (
        <div className="clone-log" ref={listRef} data-lenis-prevent aria-live="polite">
          {ended && <p className="clone-ended">Call ended · your transcript</p>}
          {lines.map((l) => (
            <div key={l.id} className={`clone-line${l.final ? "" : " interim"}`}>
              <span className={`clone-who ${l.who}`}>{l.who === "you" ? "You" : "AI Gaurang"}</span>
              <p>{l.text}</p>
            </div>
          ))}
        </div>
      ) : (
        (phase === "idle" || phase === "live") && (
          <div className="clone-hints">
            <span>{phase === "live" ? "Say hi, or try:" : "Try asking:"}</span>
            <div>{HINTS.map((h) => <em key={h}>“{h}”</em>)}</div>
          </div>
        )
      )}

      {error && <p className="aura-error">{error}</p>}

      <div className="clone-actions">
        {inCall ? (
          <>
            <button type="button" className="clone-btn ghost" onClick={toggleMute} aria-pressed={muted} disabled={phase === "connecting"}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0M12 17v5" />
                {muted && <path d="M3 3l18 18" />}
              </svg>
              {muted ? "Unmute" : "Mute"}
            </button>
            <button type="button" className="clone-btn end" onClick={() => roomRef.current?.disconnect()}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10.7 13.3a16 16 0 0 0 3.4 2.6l1.3-1.3a2 2 0 0 1 2.1-.4 12 12 0 0 0 2.6.6 2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3 4.2 2 2 0 0 1 5 2h3a2 2 0 0 1 2 1.7 12 12 0 0 0 .7 2.8 2 2 0 0 1-.5 2.1L8.9 9.9M22 2 2 22" />
              </svg>
              End call
            </button>
          </>
        ) : (
          <button type="button" className="clone-btn primary" onClick={call}>
            {ended ? "Call again" : "Talk to my AI"}
          </button>
        )}
      </div>

      <p className="clone-fine">
        You're talking to an AI, not me. Calls end after 5 minutes or 45 seconds of silence.
        The transcript stays in your browser; calls aren't recorded.
      </p>
    </div>
  )
}

/* Aura re-renders on every volume change, so keep that state here, not in the whole panel. */
function CloneAura({ state, analyser }: { state: AgentState | "idle" | "connecting"; analyser: React.RefObject<AnalyserNode | null> }) {
  const [volume, setVolume] = useState(0)
  useEffect(() => {
    if (state !== "speaking") return setVolume(0)
    let raf = 0
    const buf = new Float32Array(512)
    const loop = () => {
      const a = analyser.current
      if (a) {
        a.getFloatTimeDomainData(buf)
        let sum = 0
        for (const x of buf) sum += x * x
        setVolume(Math.min(1, Math.sqrt(sum / buf.length) * 4)) // RMS, scaled to ~0-1 for speech
      }
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(raf)
  }, [state, analyser])

  return (
    <AgentAudioVisualizerAura
      size="lg"
      state={state}
      volume={volume}
      color="#1FD5F9"
      colorShift={0.3}
      className="clone-aura"
      style={{ height: 168 }}
      aria-hidden="true"
    />
  )
}
