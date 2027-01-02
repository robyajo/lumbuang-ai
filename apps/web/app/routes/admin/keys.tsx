import { Link } from "react-router"
import type { Route } from "./+types/keys"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { requireUser } from "~/.server/auth"
import { listKeys } from "~/.server/vault"
import { CapabilityBadges } from "~/components/capability-badges"
import { PageHeader } from "~/components/page-header"
import { pageMeta } from "~/lib/seo"

export function meta({ matches }: Route.MetaArgs) {
  return pageMeta({
    title: "Kunci API",
    description: "Daftar API key yang tersimpan terenkripsi di vault.",
    path: "/admin/keys",
    matches,
    index: false,
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request)
  return { keys: await listKeys(user) }
}

export default function KeysPage({ loaderData }: Route.ComponentProps) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Kunci API"
        description="Semua kunci disimpan terenkripsi dan bisa diambil lagi."
        action={
          <Button nativeButton={false} render={<Link to="/admin/keys/new" />}>Tambah kunci</Button>
        }
      />

      <div className="grid gap-4">
        {loaderData.keys.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Belum ada kunci</CardTitle>
              <CardDescription>Tambahkan API key dari provider mana pun.</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          loaderData.keys.map((key) => (
            <Card key={key.id}>
              <CardHeader>
                <CardTitle>{key.name}</CardTitle>
                <CardDescription>
                  {key.providerName} · ••••{key.keyHint} · {key.lastCheckStatus}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <CapabilityBadges capabilities={key.detectedCapabilities} />
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" nativeButton={false} render={<Link to={`/admin/chat/${key.id}`} />}>
                    Uji coba chat
                  </Button>
                  <Button variant="outline" nativeButton={false} render={<Link to={`/admin/keys/${key.id}`} />}>
                    Buka detail
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
