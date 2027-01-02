/** Nilai opsi "provider kustom baru" pada pilihan provider. */
export const NEW_PROVIDER_VALUE = "custom"

export const AUTH_STYLES = [
  { value: "bearer", label: "Bearer token" },
  { value: "x-api-key", label: "Header x-api-key" },
  { value: "anthropic", label: "Anthropic" },
  { value: "google", label: "Google query key" },
] as const

export type CustomProviderInput = {
  name: string
  baseUrl: string
  modelsPath: string
  authStyle: string
}

export function slugifyProvider(name: string) {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "")
  return slug || "custom"
}

function isHttpUrl(value: string) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

export function parseCustomProvider(
  form: FormData,
): { provider: CustomProviderInput } | { error: string } {
  const read = (field: string) => String(form.get(field) ?? "").trim()
  const name = read("providerName")
  const baseUrl = read("providerBaseUrl")
  const modelsPath = read("providerModelsPath") || "/models"
  const authStyle = read("providerAuthStyle") || "bearer"

  if (!name || !baseUrl) {
    return { error: "Nama provider dan base URL wajib diisi untuk provider kustom." }
  }
  if (name.length > 120) {
    return { error: "Nama provider maksimal 120 karakter." }
  }
  if (!isHttpUrl(baseUrl)) {
    return { error: "Base URL harus berupa alamat lengkap, misalnya https://llm.example.com/v1." }
  }
  if (baseUrl.length > 255 || modelsPath.length > 255) {
    return { error: "Base URL dan path model maksimal 255 karakter." }
  }
  if (!AUTH_STYLES.some((style) => style.value === authStyle)) {
    return { error: "Cara autentikasi tidak dikenali." }
  }

  return { provider: { name, baseUrl, modelsPath, authStyle } }
}
