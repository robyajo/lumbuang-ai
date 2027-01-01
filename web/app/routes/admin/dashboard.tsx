import { Link } from "react-router"
import type { Route } from "./+types/dashboard"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { requireUser } from "~/.server/auth"
import { listKeys, vaultStats } from "~/.server/vault"
import { CapabilityBadges } from "~/components/capability-badges"
import { pageMeta } from "~/lib/seo"

export function meta({ matches }: Route.MetaArgs) {
  return pageMeta({
    title: "Ringkasan",
    description: "Pantau kunci API, provider, dan hasil pengecekan kemampuan.",
    path: "/admin",
    matches,
    index: false,
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request)
  const [stats, keys] = await Promise.all([vaultStats(user), listKeys(user)])
  return { stats, keys: keys.slice(0, 5) }
}

export default function AdminDashboard({ loaderData }: Route.ComponentProps) {
  const cards = [
    { label: "Kunci tersimpan", value: loaderData.stats.keys },
    { label: "Provider", value: loaderData.stats.providers },
    { label: "Kunci valid", value: loaderData.stats.valid },
    { label: "Belum dicek", value: loaderData.stats.unchecked },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium">Ringkasan vault</h1>
          <p className="text-muted-foreground">Pantau kunci, provider, dan hasil pengecekan.</p>
        </div>
        <Button nativeButton={false} render={<Link to="/admin/keys/new" />}>Tambah kunci</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardHeader>
              <CardDescription>{card.label}</CardDescription>
              <CardTitle className="text-3xl">{card.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Kunci terbaru</CardTitle>
          <CardDescription>Nilai rahasia tetap tersembunyi sampai diambil.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {loaderData.keys.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada kunci. Tambahkan yang pertama.</p>
          ) : (
            loaderData.keys.map((key) => (
              <Link
                key={key.id}
                to={`/admin/keys/${key.id}`}
                className="flex flex-col gap-2 rounded-lg border p-4 hover:bg-muted/40"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{key.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {key.providerName} · ••••{key.keyHint}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground uppercase">{key.lastCheckStatus}</p>
                </div>
                <CapabilityBadges capabilities={key.detectedCapabilities} />
              </Link>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
