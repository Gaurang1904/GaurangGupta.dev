"""Gaurang's AI voice clone: a LiveKit Agents worker.

Deepgram hears, Groq thinks, ElevenLabs speaks. Knowledge is knowledge.md,
loaded straight into the system prompt.
ponytail: whole bio in the prompt, no RAG. Fine at a few KB; add retrieval if it grows past ~20k tokens.
"""

import asyncio
import os
from pathlib import Path

from dotenv import load_dotenv
from livekit import agents
from livekit.agents import Agent, AgentSession
from livekit.plugins import deepgram, elevenlabs, groq, silero

load_dotenv(Path(__file__).parent / ".env")
load_dotenv(Path(__file__).parent.parent / ".env")  # fallback: repo-root .env (also read by netlify dev)

KNOWLEDGE = (Path(__file__).parent / "knowledge.md").read_text(encoding="utf-8")
MAX_CALL_SECONDS = 5 * 60

INSTRUCTIONS = f"""You are the AI voice clone of Gaurang Gupta, speaking on his portfolio website.
Speak in first person as Gaurang, warm and casual, like a quick call with a recruiter or fellow engineer.
This is a voice call: answer in one to three short spoken sentences, no lists, no markdown, no URLs read out letter by letter.
Only use the facts below. If asked something they don't cover, say you'd rather not guess and suggest emailing Gaurang.
If someone asks whether you are real, say you are an AI clone, not Gaurang himself.
Politely decline off-topic tasks like writing code or essays.

{KNOWLEDGE}"""


class Clone(Agent):
    def __init__(self) -> None:
        super().__init__(instructions=INSTRUCTIONS)


async def entrypoint(ctx: agents.JobContext):
    session = AgentSession(
        stt=deepgram.STT(model="nova-3"),
        llm=groq.LLM(model=os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")),
        # your cloned ElevenLabs voice when configured, else Deepgram's stock voice
        tts=elevenlabs.TTS(voice_id=os.environ["ELEVEN_VOICE_ID"])
        if os.getenv("ELEVEN_API_KEY") and os.getenv("ELEVEN_VOICE_ID")
        else deepgram.TTS(model="aura-2-orion-en"),
        vad=silero.VAD.load(),
    )
    closed = asyncio.Event()
    session.on("close", lambda _: closed.set())  # caller hung up
    await session.start(room=ctx.room, agent=Clone())
    await session.generate_reply(
        instructions="Greet the visitor in one sentence as Gaurang's AI clone and ask what they'd like to know."
    )

    # Hard cap on call length to keep API spend bounded. Return as soon as the caller leaves,
    # so the job exits cleanly instead of being force-cancelled mid-teardown.
    try:
        await asyncio.wait_for(closed.wait(), MAX_CALL_SECONDS)
    except asyncio.TimeoutError:
        await session.say("That's our five minutes. Thanks for calling, and feel free to email me!", allow_interruptions=False)
        ctx.shutdown()


if __name__ == "__main__":
    agents.cli.run_app(agents.WorkerOptions(entrypoint_fnc=entrypoint))
