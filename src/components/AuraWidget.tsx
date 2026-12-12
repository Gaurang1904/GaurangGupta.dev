import { Suspense, lazy, useEffect, useRef, useState } from "react"
import type { Room, RemoteParticipant } from "livekit-client"
import type { AgentState as AuraState } from "./agents-ui/agent-audio-visualizer-aura"

/*
  AI clone launcher: LiveKit's Aura orb floats bottom-right. Click it to start a voice call with
  the clone (LiveKit agent in voice-agent/). While a call runs, a small live-captions card sits
  beside the orb; there is no pop-up panel.
  Reads from the call: agent presence + state (lk.agent.state), transcript text streams
  (lk.transcription, with interim flag), and the agent's audio level for the orb.
*/

// WebGL shader + its runner load after first paint, not in the main bundle
const AgentAudioVisualizerAura = lazy(() =>
  import("./agents-ui/agent-audio-visualizer-aura").then((m) => ({ default: m.AgentAudioVisualizerAura })),
)

type Line = { id: string; who: "you" | "clone"; text: string; final: boolean }
type Phase = "idle" | "connecting" | "waking" | "live" | "ended" | "error" | "offline"
type AgentState = "initializing" | "listening" | "thinking" | "speaking"

const CALL_LIMIT_S = 5 * 60 // matches MAX_CALL_SECONDS in voice-agent/agent.py
const WAKE_S = 20 // expected cold start shown as a countdown
const JOIN_TIMEOUT_MS = 25_000
const ORB_PX = 104
const HINT = "What did you build at KGF Developers?"
const STATE_LABEL: Record<AgentState, string> = {
  initializing: "Connecting",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

export function AuraWidget() {
  const [phase, setPhase] = useState<Phase>("idle")
  const [agentState, setAgentState] = useState<AgentState>("initializing")
  const [lines, setLines] = useState<Line[]>([])
  const [error, setError] = useState("")
  const [muted, setMuted] = useState(false)
  const [tick, setTick] = useState(0) // seconds since the current phase started
  const roomRef = useRef<Room | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const logRef = useRef<HTMLOListElement>(null)

  useEffect(() => () => { roomRef.current?.disconnect() }, [])

  // one clock for both the wake countdown and the call timer
  useEffect(() => {
    if (phase !== "waking" && phase !== "live") return
    setTick(0)
    const id = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [phase])

  // Esc dismisses the card when no call is running
  useEffect(() => {
    if (phase !== "ended" && phase !== "error" && phase !== "offline") return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPhase("idle") }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [phase])

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  async function call() {
    setError("")
    setLines([])
    setMuted(false)
    setAgentState("initializing")
    setPhase("connecting")
    let joinTimer = 0
    try {
      const res = await fetch("/api/voice-token", { method: "POST" })
      if (res.status === 503) return setPhase("offline")
      if (!res.ok) throw new Error(`Couldn't start the call (${res.status}).`)
      const { url, token } = await res.json()

      const { Room, RoomEvent, Track, ParticipantKind } = await import("livekit-client") // ~170 kB gz, load only on call
      const room = new Room()
      roomRef.current = room
      let failed = false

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
          roomRef.current = null
          if (!failed) setPhase("ended")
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
        failed = true
        setError("My AI clone didn't pick up. Please try again in a minute.")
        setPhase("error")
        room.disconnect()
      }, JOIN_TIMEOUT_MS)
      room.remoteParticipants.forEach(onAgent) // agent may already be in the room
    } catch (e) {
      clearTimeout(joinTimer)
      roomRef.current?.disconnect()
      setError(e instanceof Error && e.name === "NotAllowedError"
        ? "Mic access is needed to talk to me. Allow it in your browser and try again."
        : e instanceof Error ? e.message : "Something went wrong.")
      setPhase("error")
    }
  }

  async function toggleMute() {
    const lp = roomRef.current?.localParticipant
    if (!lp) return
    await lp.setMicrophoneEnabled(muted)
    setMuted(!muted)
  }

  const inCall = phase === "connecting" || phase === "waking" || phase === "live"
  const orbState: AuraState = phase === "live" ? agentState : inCall ? "connecting" : "idle"
  const lastClone = [...lines].reverse().find((l) => l.who === "clone")
  const tail = lines[lines.length - 1]
  const lastYou = tail?.who === "you" ? tail : undefined

  return (
    <div className={`clone-dock${phase !== "idle" ? " has-card" : ""}`}>
      {phase === "idle" && (
        <div className="clone-tip" role="tooltip" id="clone-tip">
          <strong>Talk to my AI clone</strong>
          <span>Ask about my projects, experience or stack. Voice call · it's an AI, not me · not recorded.</span>
        </div>
      )}

      {phase !== "idle" && (
        <section className="clone-card" aria-live="polite" aria-label="AI clone call">
          {inCall ? (
            <>
              <header className="clone-status">
                <i className={`clone-led ${phase === "live" ? "live" : "wake"}`} />
                {phase === "live" ? (
                  <>
                    <b>{STATE_LABEL[agentState]}</b>
                    <span className="clone-clock">{fmt(Math.min(tick, CALL_LIMIT_S))} / {fmt(CALL_LIMIT_S)}</span>
                  </>
                ) : (
                  <>
                    <b>{phase === "connecting" ? "Dialling…" : "Waking up my AI…"}</b>
                    {phase === "waking" && <span className="clone-clock">{Math.max(0, WAKE_S - tick) || "…"}s</span>}
                  </>
                )}
              </header>

              <div className="clone-captions">
                {lastClone ? (
                  <p className={`clone-cap${lastClone.final ? "" : " interim"}`}>{lastClone.text}</p>
                ) : (
                  <p className="clone-cap muted">
                    {phase === "live" ? <>Say hi, or try “{HINT}”</> : "Your AI clone is joining the call."}
                  </p>
                )}
                {lastYou && <p className={`clone-cap you${lastYou.final ? "" : " interim"}`}>You: {lastYou.text}</p>}
              </div>

              <div className="clone-actions">
                <button type="button" className="clone-btn ghost" onClick={toggleMute} aria-pressed={muted} disabled={phase === "connecting"}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0M12 17v5" />
                    {muted && <path d="M3 3l18 18" />}
                  </svg>
                  {muted ? "Unmute" : "Mute"}
                </button>
                <button type="button" className="clone-btn end" onClick={() => roomRef.current?.disconnect()}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10.7 13.3a16 16 0 0 0 3.4 2.6l1.3-1.3a2 2 0 0 1 2.1-.4 12 12 0 0 0 2.6.6 2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3 4.2 2 2 0 0 1 5 2h3a2 2 0 0 1 2 1.7 12 12 0 0 0 .7 2.8 2 2 0 0 1-.5 2.1L8.9 9.9M22 2 2 22" />
                  </svg>
                  End
                </button>
              </div>
              <p className="clone-fine">AI, not me · ends after 5 min or 45 s of silence · not recorded</p>
            </>
          ) : (
            <>
              <button type="button" className="clone-x" aria-label="Dismiss" onClick={() => setPhase("idle")}>×</button>
              {phase === "offline" ? (
                <>
                  <b className="clone-head">My AI clone is resting</b>
                  <p className="clone-cap muted">
                    It's offline right now. Reach me at <a href="mailto:gauranggupta192004@gmail.com">gauranggupta192004@gmail.com</a>.
                  </p>
                </>
              ) : phase === "error" ? (
                <>
                  <b className="clone-head">Couldn't connect</b>
                  <p className="clone-cap muted">{error}</p>
                </>
              ) : (
                <>
                  <b className="clone-head">Call ended</b>
                  {lines.length > 0 ? (
                    <details className="clone-transcript">
                      <summary>Transcript · {lines.length} {lines.length === 1 ? "line" : "lines"}</summary>
                      <ol ref={logRef} data-lenis-prevent>
                        {lines.map((l) => (
                          <li key={l.id} className={l.who}>
                            <span>{l.who === "you" ? "You" : "AI Gaurang"}</span>
                            {l.text}
                          </li>
                        ))}
                      </ol>
                    </details>
                  ) : (
                    <p className="clone-cap muted">Nothing was said this time.</p>
                  )}
                  <p className="clone-fine">The transcript stays in your browser and disappears when you leave.</p>
                </>
              )}
              {phase !== "offline" && (
                <div className="clone-actions">
                  <button type="button" className="clone-btn primary" onClick={call}>Call again</button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      <button
        type="button"
        className="clone-orb"
        onClick={() => { if (!inCall) call() }}
        aria-label={inCall ? "Call with my AI clone in progress" : "Talk to my AI clone"}
        aria-describedby={phase === "idle" ? "clone-tip" : undefined}
        aria-disabled={inCall}
      >
        <Suspense fallback={<span className="clone-orb-fallback" />}>
          <OrbVisual state={orbState} analyser={analyserRef} />
        </Suspense>
      </button>
    </div>
  )
}

/* The orb re-renders on every volume change, so that state lives here, not in the whole widget. */
function OrbVisual({ state, analyser }: { state: AuraState; analyser: React.RefObject<AnalyserNode | null> }) {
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
      state={state}
      volume={volume}
      color="#1FD5F9"
      colorShift={0.3}
      style={{ height: ORB_PX }}
      aria-hidden="true"
    />
  )
}
