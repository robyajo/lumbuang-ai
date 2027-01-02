import { useEffect, useRef, useState } from "react"
import { chatHistory, readLines, type ChatEvent, type ChatMessage } from "~/lib/chat"

async function readError(response: Response) {
  // Sesi yang berakhir dialihkan ke halaman masuk, jadi jawabannya HTML.
  if (!response.headers.get("content-type")?.includes("application/json")) {
    return response.redirected
      ? "Sesi Anda berakhir. Muat ulang halaman lalu masuk lagi."
      : "Server tidak dapat memproses pesan. Coba lagi."
  }
  const payload = (await response.json()) as { error?: string }
  return payload.error ?? "Pesan gagal dikirim."
}

export function useChat(keyId: number) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const active = useRef<AbortController | null>(null)

  useEffect(() => () => active.current?.abort(), [])

  async function run(model: string, conversation: ChatMessage[]) {
    active.current?.abort()
    const abort = new AbortController()
    active.current = abort

    const reply: ChatMessage = { id: crypto.randomUUID(), role: "assistant", content: "" }
    const update = (change: Partial<ChatMessage>) => {
      if (active.current !== abort) {
        return
      }
      Object.assign(reply, change)
      setMessages([...conversation, { ...reply }])
    }

    update({})
    setIsStreaming(true)

    try {
      const response = await fetch(`/admin/chat/${keyId}/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, messages: chatHistory(conversation) }),
        signal: abort.signal,
      })

      if (!response.body || !response.headers.get("content-type")?.includes("application/x-ndjson")) {
        update({ error: await readError(response) })
        return
      }

      for await (const line of readLines(response.body)) {
        if (!line) {
          continue
        }
        const event = JSON.parse(line) as ChatEvent
        if (event.type === "text") {
          update({ content: reply.content + event.value })
        } else if (event.type === "reasoning") {
          update({ reasoning: (reply.reasoning ?? "") + event.value })
        } else {
          update({ error: event.value })
        }
      }

      if (!reply.content && !reply.error) {
        update({ error: "Model tidak memberikan jawaban." })
      }
    } catch {
      update({
        error: abort.signal.aborted ? "Jawaban dihentikan." : "Sambungan terputus. Coba lagi.",
      })
    } finally {
      if (active.current === abort) {
        active.current = null
        setIsStreaming(false)
      }
    }
  }

  return {
    messages,
    isStreaming,
    send(model: string, content: string) {
      void run(model, [...messages, { id: crypto.randomUUID(), role: "user", content }])
    },
    /** Ulangi pertanyaan terakhir, misalnya setelah saldo diisi atau model diganti. */
    retry(model: string) {
      void run(model, messages.slice(0, -1))
    },
    stop() {
      active.current?.abort()
    },
    reset() {
      active.current?.abort()
      active.current = null
      setIsStreaming(false)
      setMessages([])
    },
  }
}
