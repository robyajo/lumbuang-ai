import { Form, Link, redirect, useNavigation } from "react-router"
import type { Route } from "./+types/register"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { Separator } from "~/components/ui/separator"
import { GoogleAuthButton } from "~/components/google-auth-button"
import { AuthFrame } from "~/components/auth-frame"
import { getUser, register } from "~/.server/auth"
import { googleConfigured } from "~/.server/google-oauth"
import { pageMeta } from "~/lib/seo"

export function meta({ matches }: Route.MetaArgs) {
  return pageMeta({
    title: "Daftar",
    description: "Buat akun Lumbuang AI Vault untuk menyimpan API key.",
    path: "/auth/register",
    matches,
    index: false,
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request)
  if (user) {
    throw redirect("/admin")
  }
  return { googleEnabled: googleConfigured() }
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData()
  const name = String(form.get("name") ?? "")
  const email = String(form.get("email") ?? "")
  const password = String(form.get("password") ?? "")
  const result = await register(name, email, password)

  if ("error" in result) {
    return { error: result.error }
  }

  throw redirect("/admin", {
    headers: { "Set-Cookie": result.cookie },
  })
}

export default function RegisterPage({ actionData, loaderData }: Route.ComponentProps) {
  const navigation = useNavigation()
  const pending = navigation.state !== "idle"

  return (
    <AuthFrame>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Buat akun vault</CardTitle>
          <CardDescription>Daftar dengan Google atau email untuk mulai menyimpan kunci.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {loaderData.googleEnabled ? (
            <>
              <GoogleAuthButton label="Daftar dengan Google" disabled={pending} />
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
                <FieldLabel htmlFor="name">Nama</FieldLabel>
                <Input id="name" name="name" required autoComplete="name" />
              </Field>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" name="email" type="email" required autoComplete="username" />
              </Field>
              <Field>
                <FieldLabel htmlFor="password">Kata sandi</FieldLabel>
                <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
              </Field>
            </FieldGroup>
            {actionData?.error ? (
              <p className="text-sm text-destructive">{actionData.error}</p>
            ) : null}
            <Button type="submit" disabled={pending}>
              {pending ? "Mendaftarkan..." : "Daftar"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Sudah punya akun?{" "}
              <Link to="/auth/login" className="text-foreground underline-offset-4 hover:underline">
                Masuk
              </Link>
            </p>
          </Form>
        </CardContent>
      </Card>
    </AuthFrame>
  )
}
