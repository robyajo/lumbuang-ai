import { Form, Link, redirect, useNavigation } from "react-router"
import type { Route } from "./+types/login"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { getUser, login } from "~/.server/auth"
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
  return null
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

export default function LoginPage({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation()
  const pending = navigation.state !== "idle"

  return (
    <div className="flex min-h-svh items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Masuk ke vault</CardTitle>
          <CardDescription>Gunakan akun admin atau user yang sudah di-seed.</CardDescription>
        </CardHeader>
        <CardContent>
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
            {actionData?.error ? (
              <p className="text-sm text-destructive">{actionData.error}</p>
            ) : null}
            <Button type="submit" disabled={pending}>
              {pending ? "Memeriksa..." : "Masuk"}
            </Button>
            <Button variant="ghost" nativeButton={false} render={<Link to="/" />}>
              Kembali ke beranda
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
