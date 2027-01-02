import { readLines, type ChatEvent, type ChatTurn } from "../lib/chat"

type ChatTarget = {
  authStyle: string
  apiKey: string
  baseUrl: string
  model: string
  messages: ChatTurn[]
}

type ChatFormat = "openai" | "anthropic" | "google" | "cohere"

/** Batas menunggu penyedia mulai menjawab; model penalaran bisa lama sebelum token pertama. */
const RESPONSE_TIMEOUT_MS = 120_000
const ANTHROPIC_MAX_TOKENS = 4096

export function chatFormat(authStyle: string, baseUrl: string): ChatFormat {
  if (authStyle === "anthropic" || authStyle === "google") {
    return authStyle
  }
  const url = new URL(baseUrl)
  const isCohere = url.hostname === "api.cohere.com" || url.hostname === "api.cohere.ai"
  return isCohere && url.pathname.startsWith("/v2") ? "cohere" : "openai"
}

export function buildChatRequest({ authStyle, apiKey, baseUrl, model, messages }: ChatTarget) {
  const format = chatFormat(authStyle, baseUrl)
  const base = baseUrl.replace(/\/+$/, "")
  const headers: Record<string, string> = {
    Accept: "text/event-stream",
    "Content-Type": "application/json",
  }

  if (format === "google") {
    headers["x-goog-api-key"] = apiKey
    const path = model.replace(/^models\//, "").split("/").map(encodeURIComponent).join("/")
    return {
      format,
      url: `${base}/models/${path}:streamGenerateContent?alt=sse`,
      headers,
      body: {
        contents: messages.map((message) => ({
          role: message.role === "assistant" ? "model" : "user",
          parts: [{ text: message.content }],
        })),
      },
    }
  }

  if (format === "anthropic") {
    headers["x-api-key"] = apiKey
    headers["anthropic-version"] = "2023-06-01"
    return {
      format,
      url: `${base}/messages`,
      headers,
      body: { model, messages, max_tokens: ANTHROPIC_MAX_TOKENS, stream: true },
    }
  }

  if (authStyle === "x-api-key") {
    headers["x-api-key"] = apiKey
  } else {
    headers.Authorization = `Bearer ${apiKey}`
  }

  return {
    format,
    url: `${base}${format === "cohere" ? "/chat" : "/chat/completions"}`,
    headers,
    body: { model, messages, stream: true },
  }
}

/** Bentuk respons tiap penyedia berbeda. */
type Json = any

function errorDetail(payload: Json): string {
  const error = Array.isArray(payload) ? payload[0]?.error : payload?.error
  const detail = error?.message ?? error ?? payload?.message ?? payload?.detail
  return typeof detail === "string" ? detail : ""
}

export function parseChatPayload(format: ChatFormat, payload: Json): ChatEvent[] {
  if (payload?.error) {
    return [{ type: "error", value: errorDetail(payload) || "Penyedia menghentikan jawaban." }]
  }

  const events: ChatEvent[] = []
  const add = (type: ChatEvent["type"], value: unknown) => {
    if (typeof value === "string" && value) {
      events.push({ type, value })
    }
  }

  if (format === "google") {
    for (const part of payload?.candidates?.[0]?.content?.parts ?? []) {
      add(part.thought ? "reasoning" : "text", part.text)
    }
  } else if (format === "anthropic") {
    add("reasoning", payload?.delta?.thinking)
    add("text", payload?.delta?.text)
  } else if (format === "cohere") {
    add("reasoning", payload?.delta?.message?.content?.thinking)
    add("text", payload?.delta?.message?.content?.text)
  } else {
    // Gateway yang mengabaikan `stream` mengirim `message`, bukan `delta`.
    const choice = payload?.choices?.[0]
    const message = choice?.delta ?? choice?.message
    add("reasoning", message?.reasoning_content ?? message?.reasoning)
    add("text", message?.content)
  }

  return events
}

const STATUS_MESSAGES: Record<number, string> = {
  400: "Penyedia menolak permintaan. Periksa kunci dan nama model.",
  401: "Kunci ditolak penyedia. Periksa atau ganti kuncinya.",
  402: "Kunci dikenali, tetapi saldo akun penyedia tidak cukup.",
  403: "Kunci ini tidak punya izin untuk model tersebut.",
  404: "Model atau alamat chat tidak ditemukan.",
  429: "Batas pemakaian atau kuota penyedia tercapai.",
}

export function describeFailure(status: number, text: string, apiKey: string) {
  let detail = ""
  try {
    detail = errorDetail(JSON.parse(text))
  } catch {
    // Halaman galat non-JSON tidak berguna bagi pengguna.
  }
  const summary =
    STATUS_MESSAGES[status] ??
    (status >= 500 ? "Penyedia sedang bermasalah. Coba lagi nanti." : "Penyedia menolak permintaan.")
  const safeDetail = detail.replaceAll(apiKey, "••••").slice(0, 300)
  return `${summary} (${status}${safeDetail ? `: ${safeDetail}` : ""})`
}

/** Kirim percakapan ke penyedia dan teruskan jawabannya sebagai NDJSON. */
export async function streamChat(target: ChatTarget, signal: AbortSignal): Promise<Response> {
  const request = buildChatRequest(target)
  const abort = new AbortController()
  const stop = () => abort.abort()
  signal.addEventListener("abort", stop, { once: true })
  const timeout = setTimeout(stop, RESPONSE_TIMEOUT_MS)

  let upstream: Response
  try {
    upstream = await fetch(request.url, {
      method: "POST",
      headers: request.headers,
      body: JSON.stringify(request.body),
      // Pengalihan bisa membawa kunci ke alamat lain.
      redirect: "error",
      signal: abort.signal,
    })
    if (!upstream.ok || !upstream.body) {
      const message = describeFailure(upstream.status, await upstream.text(), target.apiKey)
      return Response.json({ error: message }, { status: 502 })
    }
  } catch {
    return Response.json(
      { error: "Penyedia tidak dapat dihubungi. Periksa alamatnya atau coba lagi." },
      { status: 502 },
    )
  } finally {
    clearTimeout(timeout)
  }

  const isEventStream = upstream.headers.get("content-type")?.includes("text/event-stream")
  const events = isEventStream
    ? readEventStream(request.format, upstream.body)
    : readWholeBody(request.format, upstream)
  const encoder = new TextEncoder()

  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const send = (event: ChatEvent) =>
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`))
      try {
        const next = await events.next()
        if (next.done) {
          controller.close()
          return
        }
        send({ ...next.value, value: next.value.value.replaceAll(target.apiKey, "••••") })
      } catch {
        if (!abort.signal.aborted) {
          send({ type: "error", value: "Sambungan ke penyedia terputus di tengah jawaban." })
        }
        controller.close()
      }
    },
    cancel: stop,
  })

  return new Response(body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
    },
  })
}

async function* readEventStream(format: ChatFormat, body: ReadableStream<Uint8Array>) {
  for await (const line of readLines(body)) {
    if (!line.startsWith("data:")) {
      continue
    }
    const data = line.slice(5).trim()
    if (data === "[DONE]") {
      return
    }
    let payload: Json
    try {
      payload = JSON.parse(data)
    } catch {
      continue
    }
    yield* parseChatPayload(format, payload)
  }
}

async function* readWholeBody(format: ChatFormat, response: Response) {
  const payload = await response.json().catch(() => null)
  const events = parseChatPayload(format, payload)
  if (events.length === 0) {
    yield { type: "error", value: "Jawaban penyedia tidak dapat dibaca." } satisfies ChatEvent
    return
  }
  yield* events
}
