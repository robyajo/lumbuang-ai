import { Form, redirect } from "react-router"
import type { Route } from "./+types/providers"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { NativeSelect } from "~/components/ui/native-select"
import { requireUser } from "~/.server/auth"
import { createCustomProvider, listProviders } from "~/.server/vault"
import { CapabilityBadges } from "~/components/capability-badges"
import { pageMeta } from "~/lib/seo"

export function meta({ matches }: Route.MetaArgs) {
  return pageMeta({
    title: "Provider",
    description: "Katalog provider AI dan API kustom yang tersimpan di vault.",
    path: "/admin/providers",
    matches,
    index: false,
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireUser(request)
  return { providers: await listProviders() }
}

export async function action({ request }: Route.ActionArgs) {
  await requireUser(request)
  const form = await request.formData()
  const name = String(form.get("name") ?? "").trim()
  const slug = String(form.get("slug") ?? "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "-")
  const baseUrl = String(form.get("baseUrl") ?? "").trim()
  const modelsPath = String(form.get("modelsPath") ?? "/models").trim()
  const authStyle = String(form.get("authStyle") ?? "bearer")

  if (!name || !slug || !baseUrl) {
    return { error: "Nama, slug, dan base URL wajib diisi." }
  }

  await createCustomProvider({ name, slug, baseUrl, modelsPath, authStyle })
  throw redirect("/admin/providers")
}

export default function ProvidersPage({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-medium">Provider</h1>
        <p className="text-muted-foreground">Katalog bawaan dan API kustom yang Anda tambahkan.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tambah provider kustom</CardTitle>
          <CardDescription>Untuk gateway internal atau penyedia yang belum ada di katalog.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form method="post" className="flex flex-col gap-5">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">Nama</FieldLabel>
                <Input id="name" name="name" required />
              </Field>
              <Field>
                <FieldLabel htmlFor="slug">Slug</FieldLabel>
                <Input id="slug" name="slug" required placeholder="gateway-internal" />
              </Field>
              <Field>
                <FieldLabel htmlFor="baseUrl">Base URL</FieldLabel>
                <Input id="baseUrl" name="baseUrl" required placeholder="https://llm.example.com/v1" />
              </Field>
              <Field>
                <FieldLabel htmlFor="modelsPath">Path model</FieldLabel>
                <Input id="modelsPath" name="modelsPath" defaultValue="/models" />
              </Field>
              <Field>
                <FieldLabel htmlFor="authStyle">Cara autentikasi</FieldLabel>
                <NativeSelect id="authStyle" name="authStyle" className="w-full">
                  <option value="bearer">Bearer token</option>
                  <option value="x-api-key">Header x-api-key</option>
                  <option value="anthropic">Anthropic</option>
                  <option value="google">Google query key</option>
                </NativeSelect>
              </Field>
            </FieldGroup>
            {actionData?.error ? <p className="text-sm text-destructive">{actionData.error}</p> : null}
            <Button type="submit">Simpan provider</Button>
          </Form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {loaderData.providers.map((provider) => (
          <Card key={provider.id}>
            <CardHeader>
              <CardTitle>{provider.name}</CardTitle>
              <CardDescription>
                {provider.isCustom ? "Kustom" : "Katalog"} · {provider.defaultBaseUrl}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CapabilityBadges capabilities={provider.capabilities} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
