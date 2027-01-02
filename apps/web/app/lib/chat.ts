export type ChatTurn = { role: "user" | "assistant"; content: string }

export type ChatMessage = ChatTurn & {
  id: string
  reasoning?: string
  error?: string
}

/** Satu baris NDJSON dari server ke peramban. */
export type ChatEvent = { type: "text" | "reasoning" | "error"; value: string }

const NON_CHAT_MODEL =
  /embed|whisper|tts|audio|realtime|transcri|speech|dall-e|image|imagen|flux|diffusion|sdxl|veo|sora|moderation|rerank|davinci|babbage/i

/** Model contoh dari dokumentasi penyedia, dipakai sebelum daftar model pernah terbaca. */
const SUGGESTED_MODELS: Record<string, string[]> = {
  "api.river.ai": ["deepseek-ai/DeepSeek-V4.1-Flash"],
}

export function chatModels(detected: string[], baseUrl: string) {
  const models = detected.filter((model) => !NON_CHAT_MODEL.test(model))
  if (models.length > 0) {
    return models
  }
  try {
    return SUGGESTED_MODELS[new URL(baseUrl).hostname] ?? []
  } catch {
    return []
  }
}

/** Riwayat untuk penyedia: giliran yang gagal tanpa jawaban tidak ikut dikirim. */
export function chatHistory(messages: ChatTurn[]): ChatTurn[] {
  const history: ChatTurn[] = []
  for (const { role, content } of messages) {
    if (role === "assistant" && !content.trim()) {
      history.pop()
      continue
    }
    history.push({ role, content })
  }
  return history
}

/** Pecah aliran byte menjadi baris utuh, termasuk baris terakhir tanpa penutup. */
export async function* readLines(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  try {
    while (true) {
      const { done, value } = await reader.read()
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true })
      const lines = buffer.split("\n")
      buffer = done ? "" : (lines.pop() ?? "")
      for (const line of lines) {
        yield line.replace(/\r$/, "")
      }
      if (done) {
        return
      }
    }
  } finally {
    await reader.cancel().catch(() => {})
  }
}
