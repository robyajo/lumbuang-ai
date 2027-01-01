import { Link } from "react-router"
import { BrandMark } from "~/components/site-header"
import { Button } from "~/components/ui/button"

export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="vault-shell flex flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <BrandMark />
        <Button variant="ghost" nativeButton={false} render={<Link to="/" />}>
          Beranda
        </Button>
      </header>
      <div className="flex flex-1 items-center justify-center px-4 pb-16">
        {children}
      </div>
    </div>
  )
}
