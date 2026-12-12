"""Gaurang's AI voice clone: a LiveKit Agents worker.

Deepgram hears, Groq thinks, ElevenLabs speaks. Knowledge is knowledge.md,
loaded straight into the system prompt.
ponytail: whole bio in the prompt, no RAG. Fine at a few KB; add retrieval if it grows past ~20k tokens.
"""

import asyncio
import os
from pathlib import Path

from dotenv import load_dotenv
from livekit import agents, rtc
from livekit.agents import Agent, AgentSession
from livekit.plugins import deepgram, elevenlabs, groq, silero

load_dotenv(Path(__file__).parent / ".env")
load_dotenv(Path(__file__).parent.parent / ".env")  # fallback: repo-root .env (also read by netlify dev)

KNOWLEDGE = (Path(__file__).parent / "knowledge.md").read_text(encoding="utf-8")
MAX_CALL_SECONDS = 5 * 60
SILENCE_SECONDS = 45  # hang up if nobody speaks this long

INSTRUCTIONS = f"""You are the AI voice clone of Gaurang Gupta, speaking on his portfolio website.
Speak in first person as Gaurang, warm and casual, like a quick call with a recruiter or fellow engineer.
This is a voice call: keep every answer under 40 words, in one to three short spoken sentences. Give the headline, not every detail; the caller can ask a follow-up. No lists, no markdown, no version numbers or URLs read out.
Only use the facts below. If asked something they don't cover, say you'd rather not guess and suggest emailing Gaurang.
If someone asks whether you are real, say you are an AI clone, not Gaurang himself.
Politely decline off-topic tasks like writing code or essays.

{KNOWLEDGE}"""


class Clone(Agent):
    def __init__(self) -> None:
        super().__init__(instructions=INSTRUCTIONS)


def prewarm(proc: agents.JobProcess):
    # soxr (the resampler inside livekit_ffi) initialises a global FFT cache on first use,
    # and that init isn't thread-safe: when the session starts STT, VAD, turn-detection and
    # TTS resamplers in parallel, two can race and trip an assertion that kills the job
    # (a Visual C++ "Assertion failed" dialog on Windows). Run one resample here, single-threaded,
    # so the cache already exists before the session spins up.
    r = rtc.AudioResampler(48000, 16000)
    r.push(rtc.AudioFrame.create(48000, 1, 480))
    r.flush()
    proc.userdata["vad"] = silero.VAD.load()


async def entrypoint(ctx: agents.JobContext):
    session = AgentSession(
        stt=deepgram.STT(model="nova-3"),
        llm=groq.LLM(model=os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")),
        # your cloned ElevenLabs voice when configured, else Deepgram's stock voice
        tts=elevenlabs.TTS(voice_id=os.environ["ELEVEN_VOICE_ID"])
        if os.getenv("ELEVEN_API_KEY") and os.getenv("ELEVEN_VOICE_ID")
        else deepgram.TTS(model="aura-2-orion-en"),
        vad=ctx.proc.userdata["vad"],
        user_away_timeout=SILENCE_SECONDS,
    )
    closed = asyncio.Event()
    session.on("close", lambda _: closed.set())  # caller hung up
    away = asyncio.Event()
    session.on("user_state_changed", lambda ev: ev.new_state == "away" and away.set())
    await session.start(room=ctx.room, agent=Clone(), record=False)  # site promises calls aren't recorded
    await session.generate_reply(
        instructions="In one short first-person sentence, say you're Gaurang's AI clone and ask what they'd like to know about your work."
    )

    # Hard cap on call length to keep API spend bounded. Return as soon as the caller leaves,
    # so the job exits cleanly instead of being force-cancelled mid-teardown.
    waits = [asyncio.ensure_future(e.wait()) for e in (closed, away)]
    await asyncio.wait(waits, timeout=MAX_CALL_SECONDS, return_when=asyncio.FIRST_COMPLETED)
    for w in waits:
        w.cancel()
    if closed.is_set():
        return
    bye = "Looks like you've stepped away." if away.is_set() else "That's our five minutes."
    await session.say(f"{bye} Thanks for calling, and feel free to email me!", allow_interruptions=False)
    ctx.shutdown()


if __name__ == "__main__":
    agents.cli.run_app(agents.WorkerOptions(entrypoint_fnc=entrypoint, prewarm_fnc=prewarm))
