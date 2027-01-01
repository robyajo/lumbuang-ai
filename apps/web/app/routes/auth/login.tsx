import { Form, Link, redirect, useNavigation } from "react-router"
import type { Route } from "./+types/login"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { Separator } from "~/components/ui/separator"
import { GoogleAuthButton } from "~/components/google-auth-button"
import { getUser, login } from "~/.server/auth"
import { googleConfigured } from "~/.server/google-oauth"
import { pageMeta } from "~/lib/seo"

export function meta({ matches }: Route.MetaArgs) {
  return pageMeta({
    title: "Masuk",
    description: "Masuk ke Lumbuang AI Vault untuk menyimpan dan mengambil API key.",
    path: "/auth/login",
    matches,
    index: false,
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request)
  if (user) {
    throw redirect("/admin")
  }
  const error = new URL(request.url).searchParams.get("error")
  return { googleEnabled: googleConfigured(), error }
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData()
  const email = String(form.get("email") ?? "")
  const password = String(form.get("password") ?? "")
  const result = await login(email, password)

  if (!result) {
    return { error: "Email atau kata sandi salah." }
  }

  throw redirect("/admin", {
    headers: { "Set-Cookie": result.cookie },
  })
}

export default function LoginPage({ actionData, loaderData }: Route.ComponentProps) {
  const navigation = useNavigation()
  const pending = navigation.state !== "idle"
  const error = actionData?.error ?? loaderData.error

  return (
    <div className="flex min-h-svh items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Masuk ke vault</CardTitle>
          <CardDescription>Masuk dengan Google atau email yang sudah terdaftar.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {loaderData.googleEnabled ? (
            <>
              <GoogleAuthButton label="Masuk dengan Google" disabled={pending} />
              <div className="flex items-center gap-3">
                <Separator className="flex-1" />
                <span className="text-xs text-muted-foreground">atau</span>
                <Separator className="flex-1" />
              </div>
            </>
          ) : null}
          <Form method="post" className="flex flex-col gap-5">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" name="email" type="email" required autoComplete="username" />
              </Field>
              <Field>
                <FieldLabel htmlFor="password">Kata sandi</FieldLabel>
                <Input id="password" name="password" type="password" required autoComplete="current-password" />
              </Field>
            </FieldGroup>
            {error ? (
              <p className="text-sm text-destructive">{error}</p>
            ) : null}
            <Button type="submit" disabled={pending}>
              {pending ? "Memeriksa..." : "Masuk"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Belum punya akun?{" "}
              <Link to="/auth/register" className="text-foreground underline-offset-4 hover:underline">
                Daftar
              </Link>
            </p>
            <Button variant="ghost" nativeButton={false} render={<Link to="/" />}>
              Kembali ke beranda
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
