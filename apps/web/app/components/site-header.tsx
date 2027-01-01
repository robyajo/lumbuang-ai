import { Link } from "react-router"
import { Button } from "~/components/ui/button"

export function BrandMark() {
  return (
    <Link to="/" className="flex flex-col gap-0.5">
      <span className="text-[0.68rem] tracking-[0.28em] text-muted-foreground uppercase">
        Lumbuang
      </span>
      <span className="text-base font-medium tracking-tight">AI Vault</span>
    </Link>
  )
}

export function SiteHeader({
  authenticated = false,
}: {
  authenticated?: boolean
}) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
      <BrandMark />
      <div className="flex items-center gap-2">
        {authenticated ? (
          <Button nativeButton={false} render={<Link to="/admin" />}>
            Buka vault
          </Button>
        ) : (
          <>
            <Button variant="ghost" nativeButton={false} render={<Link to="/auth/login" />}>
              Masuk
            </Button>
            <Button nativeButton={false} render={<Link to="/auth/register" />}>
              Daftar
            </Button>
          </>
        )}
      </div>
    </header>
  )
}
