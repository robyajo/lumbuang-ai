import { Form, Link, redirect, useFetcher } from "react-router"
import type { Route } from "./+types/key-detail"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { requireUser } from "~/.server/auth"
import { checkKey, deleteKey, getKey, revealKey } from "~/.server/vault"
import { CapabilityBadges } from "~/components/capability-badges"
import { pageMeta } from "~/lib/seo"

export function meta({ matches }: Route.MetaArgs) {
  return pageMeta({
    title: "Detail kunci",
    description: "Lihat, ambil, atau cek kemampuan API key yang tersimpan.",
    path: "/admin/keys",
    matches,
    index: false,
  })
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireUser(request)
  const key = await getKey(user, Number(params.id))
  if (!key) {
    throw new Response("Kunci tidak ditemukan", { status: 404 })
  }

  const { encryptedKey: _, ...safe } = key
  return { key: safe }
}

export async function action({ request, params }: Route.ActionArgs) {
  const user = await requireUser(request)
  const id = Number(params.id)
  const form = await request.formData()
  const intent = String(form.get("intent") ?? "")

  if (intent === "reveal") {
    const secret = await revealKey(user, id)
    if (!secret) {
      return { error: "Kunci tidak ditemukan." }
    }
    return { secret }
  }

  if (intent === "check") {
    const result = await checkKey(user, id)
    return { check: result }
  }

  if (intent === "delete") {
    await deleteKey(user, id)
    throw redirect("/admin/keys")
  }

  return { error: "Aksi tidak dikenali." }
}

export default function KeyDetailPage({ loaderData }: Route.ComponentProps) {
  const reveal = useFetcher<typeof action>()
  const check = useFetcher<typeof action>()
  const key = loaderData.key
  const secret = reveal.data && "secret" in reveal.data ? reveal.data.secret : null

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium">{key.name}</h1>
          <p className="text-muted-foreground">
            {key.providerName} · ••••{key.keyHint}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" nativeButton={false} render={<Link to="/admin/keys" />}>
            Kembali
          </Button>
          <Button variant="outline" nativeButton={false} render={<Link to={`/admin/chat/${key.id}`} />}>
            Uji coba chat
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Kunci tersimpan</CardTitle>
          <CardDescription>Ambil nilai asli hanya saat dibutuhkan.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="font-mono text-sm">{secret ?? `••••••••${key.keyHint}`}</p>
          <div className="flex flex-wrap gap-2">
            <reveal.Form method="post">
              <input type="hidden" name="intent" value="reveal" />
              <Button type="submit" variant="outline">
                Tampilkan kunci
              </Button>
            </reveal.Form>
            <check.Form method="post">
              <input type="hidden" name="intent" value="check" />
              <Button type="submit">Cek kemampuan</Button>
            </check.Form>
            <Form method="post">
              <input type="hidden" name="intent" value="delete" />
              <Button type="submit" variant="destructive">
                Hapus
              </Button>
            </Form>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hasil pengecekan</CardTitle>
          <CardDescription>
            {key.lastCheckMessage ?? "Belum dicek. Jalankan tes untuk melihat tools, vision, dan voice."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <CapabilityBadges capabilities={key.detectedCapabilities} />
          {key.detectedModels.length > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">Model terdeteksi</p>
              <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                {key.detectedModels.slice(0, 12).map((model) => (
                  <li key={model}>{model}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
