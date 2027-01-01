import { Form, redirect, useNavigation } from "react-router"
import type { Route } from "./+types/keys-new"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { NativeSelect } from "~/components/ui/native-select"
import { Textarea } from "~/components/ui/textarea"
import { requireUser } from "~/.server/auth"
import { createKey, listProviders } from "~/.server/vault"
import { pageMeta } from "~/lib/seo"

export function meta({ matches }: Route.MetaArgs) {
  return pageMeta({
    title: "Tambah kunci",
    description: "Simpan API key baru atau kunci dari provider kustom.",
    path: "/admin/keys/new",
    matches,
    index: false,
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireUser(request)
  return { providers: await listProviders() }
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireUser(request)
  const form = await request.formData()
  const name = String(form.get("name") ?? "").trim()
  const secret = String(form.get("secret") ?? "").trim()
  const providerId = Number(form.get("providerId"))
  const baseUrl = String(form.get("baseUrl") ?? "").trim()
  const notes = String(form.get("notes") ?? "").trim()

  if (!name || !secret || !providerId) {
    return { error: "Nama, provider, dan API key wajib diisi." }
  }

  const created = await createKey({
    user,
    providerId,
    name,
    secret,
    baseUrl,
    notes,
  })

  throw redirect(`/admin/keys/${created.id}`)
}

export default function NewKeyPage({ loaderData, actionData }: Route.ComponentProps) {
  const navigation = useNavigation()

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-medium">Tambah kunci</h1>
        <p className="text-muted-foreground">Simpan API key baru atau kunci provider kustom.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Detail kunci</CardTitle>
          <CardDescription>Nilai asli hanya disimpan dalam bentuk terenkripsi.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form method="post" className="flex flex-col gap-5">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">Nama</FieldLabel>
                <Input id="name" name="name" required placeholder="OpenAI produksi" />
              </Field>
              <Field>
                <FieldLabel htmlFor="providerId">Provider</FieldLabel>
                <NativeSelect id="providerId" name="providerId" required className="w-full">
                  {loaderData.providers.map((provider) => (
                    <option key={provider.id} value={provider.id}>
                      {provider.name}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field>
                <FieldLabel htmlFor="secret">API key</FieldLabel>
                <Input id="secret" name="secret" type="password" required autoComplete="off" />
              </Field>
              <Field>
                <FieldLabel htmlFor="baseUrl">Base URL opsional</FieldLabel>
                <Input id="baseUrl" name="baseUrl" placeholder="https://api.example.com/v1" />
              </Field>
              <Field>
                <FieldLabel htmlFor="notes">Catatan</FieldLabel>
                <Textarea id="notes" name="notes" placeholder="Dipakai untuk eksperimen vision" />
              </Field>
            </FieldGroup>
            {actionData?.error ? <p className="text-sm text-destructive">{actionData.error}</p> : null}
            <Button type="submit" disabled={navigation.state !== "idle"}>
              Simpan kunci
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
