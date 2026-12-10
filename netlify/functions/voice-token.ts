// Mints a short-lived, mic-only LiveKit token for one voice call with the AI clone.
// The agent worker (voice-agent/) auto-joins every new room on LiveKit Cloud.
import { AccessToken, TrackSource } from "livekit-server-sdk"

export default async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 })

  // Only our own site may ask for tokens. Netlify sets URL to the site's main address.
  const origin = req.headers.get("origin") ?? ""
  const allowed = [process.env.URL, process.env.DEPLOY_PRIME_URL]
  const localDev = process.env.NETLIFY_DEV === "true" && origin.startsWith("http://localhost:")
  if (!allowed.includes(origin) && !localDev) return new Response("Forbidden", { status: 403 })

  const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = process.env
  if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    return new Response("Voice agent not configured", { status: 503 })
  }

  // ponytail: no per-IP rate limit; serverless memory doesn't persist. Rely on LiveKit/vendor
  // spend caps and the agent's 5-minute call limit. Add Netlify Blobs or Upstash counter if abused.
  const room = `clone-${crypto.randomUUID()}`
  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity: `visitor-${crypto.randomUUID().slice(0, 8)}`,
    ttl: 60, // only needs to live long enough to join
  })
  at.addGrant({
    room,
    roomJoin: true,
    canSubscribe: true,
    canPublish: true,
    canPublishSources: [TrackSource.MICROPHONE],
    canPublishData: false,
  })

  return Response.json({ url: LIVEKIT_URL, token: await at.toJwt() })
}

export const config = { path: "/api/voice-token" }
