import { z } from "zod"
import type { Route } from "./+types/chat-stream"
import { requireUser } from "~/.server/auth"
import { streamChat } from "~/.server/chat"
import { decryptSecret } from "~/.server/crypto"
import { getKey } from "~/.server/vault"

const chatInput = z.object({
  model: z.string().trim().min(1).max(200),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(100_000),
      }),
    )
    .min(1)
    .max(200),
})

export async function action({ request, params }: Route.ActionArgs) {
  const user = await requireUser(request)
  const input = chatInput.safeParse(await request.json().catch(() => null))
  if (!input.success) {
    return Response.json(
      { error: "Pesan tidak dapat dikirim. Isi model dan pesan, atau mulai percakapan baru." },
      { status: 400 },
    )
  }

  const id = Number(params.id)
  const key = Number.isInteger(id) ? await getKey(user, id) : null
  if (!key) {
    return Response.json({ error: "Kunci tidak ditemukan." }, { status: 404 })
  }

  const baseUrl = key.baseUrl || key.defaultBaseUrl || ""
  if (!URL.canParse(baseUrl)) {
    return Response.json({ error: "Alamat penyedia belum diisi dengan benar." }, { status: 400 })
  }

  return streamChat(
    {
      authStyle: key.authStyle,
      apiKey: decryptSecret(key.encryptedKey),
      baseUrl,
      ...input.data,
    },
    request.signal,
  )
}
