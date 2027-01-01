export const CAPABILITY_KEYS = [
  "chat",
  "tools",
  "vision",
  "voice",
  "embeddings",
  "image",
  "reasoning",
  "json",
] as const

export type CapabilityKey = (typeof CAPABILITY_KEYS)[number]
export type CapabilityMap = Record<CapabilityKey, boolean>

const EMPTY: CapabilityMap = {
  chat: false,
  tools: false,
  vision: false,
  voice: false,
  embeddings: false,
  image: false,
  reasoning: false,
  json: false,
}

function includesAny(value: string, needles: string[]) {
  return needles.some((needle) => value.includes(needle))
}

export function inferCapabilitiesFromModels(
  modelIds: string[],
  fallback: Record<string, boolean> = {},
): CapabilityMap {
  const haystack = modelIds.join(" ").toLowerCase()
  const inferred: CapabilityMap = { ...EMPTY }

  for (const key of CAPABILITY_KEYS) {
    inferred[key] = Boolean(fallback[key])
  }

  if (modelIds.length === 0) {
    return inferred
  }

  inferred.chat ||= includesAny(haystack, ["gpt", "claude", "gemini", "llama", "mistral", "grok", "deepseek", "command", "qwen", "sonar"])
  inferred.tools ||= includesAny(haystack, ["gpt-4", "gpt-5", "claude", "gemini", "grok", "command-r", "mistral-large", "llama-3"])
  inferred.vision ||= includesAny(haystack, ["vision", "vl", "gpt-4o", "gpt-4.1", "gemini", "claude-3", "claude-4", "pixtral", "llava"])
  inferred.voice ||= includesAny(haystack, ["whisper", "tts", "audio", "realtime", "voice", "speech"])
  inferred.embeddings ||= includesAny(haystack, ["embed", "embedding", "text-embedding"])
  inferred.image ||= includesAny(haystack, ["dall-e", "gpt-image", "imagen", "flux", "stable-diffusion", "sdxl"])
  inferred.reasoning ||= includesAny(haystack, ["o1", "o3", "o4", "reason", "r1", "thinking", "opus"])
  inferred.json ||= inferred.chat

  return inferred
}

export function mergeCapabilities(
  catalog: Record<string, boolean>,
  detected: Record<string, boolean>,
): CapabilityMap {
  const merged = { ...EMPTY }
  for (const key of CAPABILITY_KEYS) {
    merged[key] = Boolean(catalog[key] || detected[key])
  }
  return merged
}
