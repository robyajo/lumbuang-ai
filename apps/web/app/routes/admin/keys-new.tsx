import { useState } from "react"
import { Form, redirect, useNavigation } from "react-router"
import type { Route } from "./+types/keys-new"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { NativeSelect } from "~/components/ui/native-select"
import { Textarea } from "~/components/ui/textarea"
import { requireUser } from "~/.server/auth"
import { createKey, createKeyWithCustomProvider, listProviders } from "~/.server/vault"
import { AUTH_STYLES, NEW_PROVIDER_VALUE, parseCustomProvider } from "~/lib/custom-provider"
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
  const providerChoice = String(form.get("providerId") ?? "")
  const baseUrl = String(form.get("baseUrl") ?? "").trim()
  const notes = String(form.get("notes") ?? "").trim()

  if (!name || !secret || !providerChoice) {
    return { error: "Nama, provider, dan API key wajib diisi." }
  }

  if (providerChoice === NEW_PROVIDER_VALUE) {
    const parsed = parseCustomProvider(form)
    if ("error" in parsed) {
      return { error: parsed.error }
    }

    const created = await createKeyWithCustomProvider({
      user,
      provider: parsed.provider,
      name,
      secret,
      notes,
    })
    throw redirect(`/admin/keys/${created.id}`)
  }

  const providerId = Number(providerChoice)
  if (!providerId) {
    return { error: "Provider tidak dikenali." }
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
  const [providerChoice, setProviderChoice] = useState(
    String(loaderData.providers[0]?.id ?? NEW_PROVIDER_VALUE),
  )
  const isNewProvider = providerChoice === NEW_PROVIDER_VALUE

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
                <NativeSelect
                  id="providerId"
                  name="providerId"
                  required
                  className="w-full"
                  value={providerChoice}
                  onChange={(event) => setProviderChoice(event.target.value)}
                >
                  {loaderData.providers.map((provider) => (
                    <option key={provider.id} value={provider.id}>
                      {provider.name}
                    </option>
                  ))}
                  <option value={NEW_PROVIDER_VALUE}>+ Provider kustom baru</option>
                </NativeSelect>
                {isNewProvider ? null : (
                  <FieldDescription>
                    Tidak ada di daftar? Pilih “Provider kustom baru” di urutan terakhir.
                  </FieldDescription>
                )}
              </Field>
              {isNewProvider ? (
                <>
                  <Field>
                    <FieldLabel htmlFor="providerName">Nama provider</FieldLabel>
                    <Input
                      id="providerName"
                      name="providerName"
                      required
                      maxLength={120}
                      placeholder="Gateway internal"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="providerBaseUrl">Base URL</FieldLabel>
                    <Input
                      id="providerBaseUrl"
                      name="providerBaseUrl"
                      type="url"
                      required
                      maxLength={255}
                      placeholder="https://llm.example.com/v1"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="providerModelsPath">Path model</FieldLabel>
                    <Input
                      id="providerModelsPath"
                      name="providerModelsPath"
                      maxLength={255}
                      defaultValue="/models"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="providerAuthStyle">Cara autentikasi</FieldLabel>
                    <NativeSelect id="providerAuthStyle" name="providerAuthStyle" className="w-full">
                      {AUTH_STYLES.map((style) => (
                        <option key={style.value} value={style.value}>
                          {style.label}
                        </option>
                      ))}
                    </NativeSelect>
                  </Field>
                </>
              ) : null}
              <Field>
                <FieldLabel htmlFor="secret">API key</FieldLabel>
                <Input id="secret" name="secret" type="password" required autoComplete="off" />
              </Field>
              {isNewProvider ? null : (
                <Field>
                  <FieldLabel htmlFor="baseUrl">Base URL opsional</FieldLabel>
                  <Input id="baseUrl" name="baseUrl" placeholder="https://api.example.com/v1" />
                </Field>
              )}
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
