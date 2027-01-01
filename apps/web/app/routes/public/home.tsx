import { Link } from "react-router"
import { KeyRoundIcon, ScanSearchIcon, ShieldCheckIcon } from "lucide-react"
import type { Route } from "./+types/home"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { listProviders } from "~/.server/vault"
import { CapabilityBadges } from "~/components/capability-badges"
import { pageMeta, SITE_DESCRIPTION, SITE_NAME } from "~/lib/seo"

export function meta({ matches }: Route.MetaArgs) {
  return pageMeta({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    path: "/",
    matches,
  })
}

export async function loader() {
  try {
    const providers = await listProviders()
    return { providers }
  } catch {
    return { providers: [] }
  }
}

export default function PublicHome({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-svh bg-background">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <div>
          <p className="text-xs tracking-[0.24em] text-muted-foreground uppercase">Lumbuang</p>
          <p className="font-medium">AI Vault</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" nativeButton={false} render={<Link to="/auth/login" />}>Masuk</Button>
          <Button nativeButton={false} render={<Link to="/auth/register" />}>Daftar</Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 py-10">
        <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div className="flex flex-col gap-5">
            <p className="text-sm text-muted-foreground">Brankas pribadi untuk semua penyedia AI</p>
            <h1 className="max-w-3xl text-4xl font-medium tracking-tight md:text-6xl">
              Simpan API key, cek kemampuannya, ambil lagi kapan pun.
            </h1>
            <p className="max-w-2xl text-base text-muted-foreground md:text-lg">
              OpenAI, Anthropic, Gemini, Groq, dan provider kustom disimpan terenkripsi.
              Setiap kunci bisa diuji untuk tools, vision, voice, embeddings, dan reasoning.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" nativeButton={false} render={<Link to="/auth/register" />}>
                Buat akun
              </Button>
              <Button size="lg" variant="outline" nativeButton={false} render={<Link to="/auth/login" />}>
                Masuk
              </Button>
              <Button size="lg" variant="outline" nativeButton={false} render={<Link to="/admin/capabilities" />}>
                Lihat matriks kemampuan
              </Button>
            </div>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Yang dijaga vault ini</CardTitle>
              <CardDescription>Kunci tidak ditampilkan utuh sampai Anda memintanya.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm">
              <div className="flex gap-3">
                <ShieldCheckIcon className="mt-0.5 size-4" />
                <p>Enkripsi AES-256-GCM sebelum masuk database.</p>
              </div>
              <div className="flex gap-3">
                <KeyRoundIcon className="mt-0.5 size-4" />
                <p>Ambil kembali kunci hanya setelah login.</p>
              </div>
              <div className="flex gap-3">
                <ScanSearchIcon className="mt-0.5 size-4" />
                <p>Pengecekan langsung ke endpoint model tiap provider.</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="flex flex-col gap-4">
          <div>
            <h2 className="text-2xl font-medium">Provider yang didukung</h2>
            <p className="text-muted-foreground">Katalog awal, plus provider kustom milik Anda.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {loaderData.providers.map((provider) => (
              <Card key={provider.id}>
                <CardHeader>
                  <CardTitle>{provider.name}</CardTitle>
                  <CardDescription>{provider.defaultBaseUrl}</CardDescription>
                </CardHeader>
                <CardContent>
                  <CapabilityBadges capabilities={provider.capabilities} />
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
