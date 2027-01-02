import assert from "node:assert/strict"
import { createServer, type RequestListener } from "node:http"
import type { AddressInfo } from "node:net"
import { describe, it } from "node:test"
import { buildChatRequest, describeFailure, parseChatPayload, streamChat } from "../app/.server/chat"
import { chatHistory, chatModels } from "../app/lib/chat"

const base = { apiKey: "rahasia-123", model: "m1", messages: [{ role: "user" as const, content: "Halo" }] }

async function withProvider(
  handler: RequestListener,
  run: (baseUrl: string) => Promise<void>,
) {
  const server = createServer(handler).listen(0, "127.0.0.1")
  await new Promise((resolve) => server.once("listening", resolve))
  try {
    await run(`http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`)
  } finally {
    server.closeAllConnections()
    server.close()
  }
}

const events = async (response: Response) =>
  (await response.text()).trim().split("\n").map((line) => JSON.parse(line))

describe("chat", () => {
  it("builds the request each provider expects", () => {
    const openai = buildChatRequest({ ...base, authStyle: "bearer", baseUrl: "https://api.river.ai/v1/" })
    assert.equal(openai.url, "https://api.river.ai/v1/chat/completions")
    assert.equal(openai.headers.Authorization, "Bearer rahasia-123")

    const header = buildChatRequest({ ...base, authStyle: "x-api-key", baseUrl: "https://llm.test/v1" })
    assert.equal(header.headers["x-api-key"], "rahasia-123")
    assert.equal(header.headers.Authorization, undefined)

    const anthropic = buildChatRequest({ ...base, authStyle: "anthropic", baseUrl: "https://api.anthropic.com/v1" })
    assert.equal(anthropic.url, "https://api.anthropic.com/v1/messages")
    assert.ok("max_tokens" in anthropic.body)

    const google = buildChatRequest({
      ...base,
      model: "models/gemini-x",
      authStyle: "google",
      baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    })
    assert.equal(
      google.url,
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-x:streamGenerateContent?alt=sse",
    )
    assert.equal(google.headers["x-goog-api-key"], "rahasia-123")

    const cohere = buildChatRequest({ ...base, authStyle: "bearer", baseUrl: "https://api.cohere.com/v2" })
    assert.equal(cohere.url, "https://api.cohere.com/v2/chat")
  })

  it("reads text and reasoning from each provider", () => {
    const text = [{ type: "text", value: "Hai" }]
    assert.deepEqual(parseChatPayload("openai", { choices: [{ delta: { content: "Hai" } }] }), text)
    assert.deepEqual(parseChatPayload("anthropic", { type: "content_block_delta", delta: { text: "Hai" } }), text)
    assert.deepEqual(
      parseChatPayload("google", {
        candidates: [{ content: { parts: [{ text: "hmm", thought: true }, { text: "Hai" }] } }],
      }),
      [{ type: "reasoning", value: "hmm" }, ...text],
    )
    assert.deepEqual(
      parseChatPayload("cohere", { type: "content-delta", delta: { message: { content: { text: "Hai" } } } }),
      text,
    )
    assert.deepEqual(parseChatPayload("anthropic", { type: "error", error: { message: "Overloaded" } }), [
      { type: "error", value: "Overloaded" },
    ])
  })

  it("streams a reply split across chunks", async () => {
    await withProvider(
      (_, response) => {
        response.writeHead(200, { "Content-Type": "text/event-stream" })
        const payload = Buffer.from('data: {"choices":[{"delta":{"content":"Halo 👋"}}]}\r\n\r\ndata: [DONE]\n\n')
        response.write(payload.subarray(0, 46))
        setTimeout(() => response.end(payload.subarray(46)), 20)
      },
      async (baseUrl) => {
        const response = await streamChat({ ...base, authStyle: "bearer", baseUrl }, new AbortController().signal)
        assert.deepEqual(await events(response), [{ type: "text", value: "Halo 👋" }])
      },
    )
  })

  it("reads gateways that answer without streaming", async () => {
    await withProvider(
      (_, response) => {
        response.writeHead(200, { "Content-Type": "application/json" })
        response.end(JSON.stringify({ choices: [{ message: { content: "Utuh" } }] }))
      },
      async (baseUrl) => {
        const response = await streamChat({ ...base, authStyle: "bearer", baseUrl }, new AbortController().signal)
        assert.deepEqual(await events(response), [{ type: "text", value: "Utuh" }])
      },
    )
  })

  it("stops the provider request when the reader leaves", async () => {
    let closed!: () => void
    const providerClosed = new Promise<void>((resolve) => (closed = resolve))
    await withProvider(
      (_, response) => {
        response.on("close", closed)
        response.writeHead(200, { "Content-Type": "text/event-stream" })
        response.write('data: {"choices":[{"delta":{"content":"a"}}]}\n\n')
      },
      async (baseUrl) => {
        const response = await streamChat({ ...base, authStyle: "bearer", baseUrl }, new AbortController().signal)
        const reader = response.body!.getReader()
        await reader.read()
        await reader.cancel()
        await providerClosed
      },
    )
  })

  it("does not follow redirects with the key", async () => {
    await withProvider(
      (_, response) => response.writeHead(307, { Location: "https://example.com/" }).end(),
      async (baseUrl) => {
        const response = await streamChat({ ...base, authStyle: "bearer", baseUrl }, new AbortController().signal)
        assert.equal(response.status, 502)
      },
    )
  })

  it("explains failures without exposing the key", () => {
    const body = JSON.stringify({ error: { message: "Bad key rahasia-123" } })
    const message = describeFailure(401, body, "rahasia-123")
    assert.match(message, /Kunci ditolak/)
    assert.doesNotMatch(message, /rahasia-123/)
    assert.match(describeFailure(402, '{"error":{"message":"Billing: insufficient_funds"}}', "x1y2"), /saldo/)
  })

  it("keeps failed turns out of the history", () => {
    assert.deepEqual(
      chatHistory([
        { role: "user", content: "gagal" },
        { role: "assistant", content: "" },
        { role: "user", content: "ulang" },
      ]),
      [{ role: "user", content: "ulang" }],
    )
  })

  it("lists chat models, with a documented suggestion before the first check", () => {
    assert.deepEqual(chatModels(["text-embedding-3", "gpt-x"], "https://api.openai.com/v1"), ["gpt-x"])
    assert.equal(chatModels([], "https://api.river.ai/v1").length, 1)
    assert.deepEqual(chatModels([], ""), [])
  })
})
