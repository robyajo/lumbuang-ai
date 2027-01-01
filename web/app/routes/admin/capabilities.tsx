import type { Route } from "./+types/capabilities"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { requireUser } from "~/.server/auth"
import { listKeys, listProviders } from "~/.server/vault"
import { CAPABILITY_KEYS } from "~/lib/capabilities"
import { Badge } from "~/components/ui/badge"
import { pageMeta } from "~/lib/seo"

export function meta({ matches }: Route.MetaArgs) {
  return pageMeta({
    title: "Kemampuan",
    description: "Matriks dukungan tools, vision, voice, dan kemampuan AI lain per provider.",
    path: "/admin/capabilities",
    matches,
    index: false,
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request)
  const [providers, keys] = await Promise.all([listProviders(), listKeys(user)])
  return { providers, keys }
}

export default function CapabilitiesPage({ loaderData }: Route.ComponentProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-medium">Matriks kemampuan</h1>
        <p className="text-muted-foreground">
          Lihat provider mana yang mendukung tools, vision, voice, dan kemampuan lain.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Katalog provider</CardTitle>
          <CardDescription>Kemampuan bawaan sebelum kunci dicek langsung.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2 pr-4 font-medium">Provider</th>
                {CAPABILITY_KEYS.map((key) => (
                  <th key={key} className="px-2 py-2 font-medium capitalize">
                    {key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loaderData.providers.map((provider) => (
                <tr key={provider.id} className="border-b last:border-0">
                  <td className="py-3 pr-4">{provider.name}</td>
                  {CAPABILITY_KEYS.map((key) => (
                    <td key={key} className="px-2 py-3">
                      <Badge variant={provider.capabilities?.[key] ? "default" : "outline"}>
                        {provider.capabilities?.[key] ? "Ya" : "Tidak"}
                      </Badge>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hasil tes kunci</CardTitle>
          <CardDescription>Kemampuan yang terdeteksi setelah kunci diuji ke provider.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {loaderData.keys.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada kunci yang bisa dibandingkan.</p>
          ) : (
            loaderData.keys.map((key) => (
              <div key={key.id} className="flex flex-col gap-2 rounded-lg border p-4">
                <p className="font-medium">
                  {key.name} · {key.providerName}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {CAPABILITY_KEYS.map((capability) => (
                    <Badge
                      key={capability}
                      variant={key.detectedCapabilities?.[capability] ? "default" : "outline"}
                    >
                      {capability}
                    </Badge>
                  ))}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
