import { inferCapabilitiesFromModels, mergeCapabilities } from "../lib/capabilities"

type ProbeInput = {
  authStyle: string
  apiKey: string
  baseUrl: string
  modelsPath: string
  catalogCapabilities: Record<string, boolean>
}

function joinUrl(baseUrl: string, path: string) {
  return `${baseUrl.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`
}

function extractModelIds(payload: unknown): string[] {
  if (!payload || typeof payload !== "object") {
    return []
  }

  const record = payload as Record<string, unknown>
  const list = Array.isArray(record.data)
    ? record.data
    : Array.isArray(record.models)
      ? record.models
      : []

  return list
    .map((item) => {
      if (typeof item === "string") {
        return item
      }
      if (item && typeof item === "object") {
        const row = item as Record<string, unknown>
        return String(row.id ?? row.name ?? row.model ?? "")
      }
      return ""
    })
    .filter(Boolean)
}

export async function probeProvider(input: ProbeInput) {
  const url = new URL(joinUrl(input.baseUrl, input.modelsPath || "/models"))
  const headers = new Headers({ Accept: "application/json" })

  if (input.authStyle === "google") {
    url.searchParams.set("key", input.apiKey)
  } else if (input.authStyle === "anthropic") {
    headers.set("x-api-key", input.apiKey)
    headers.set("anthropic-version", "2023-06-01")
  } else if (input.authStyle === "x-api-key") {
    headers.set("x-api-key", input.apiKey)
  } else {
    headers.set("Authorization", `Bearer ${input.apiKey}`)
  }

  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(12000),
  })

  const text = await response.text()
  let payload: unknown = null
  try {
    payload = text ? JSON.parse(text) : null
  } catch {
    payload = null
  }

  if (!response.ok) {
    return {
      ok: false,
      status: "invalid" as const,
      message: `Provider merespons ${response.status}`,
      models: [] as string[],
      capabilities: mergeCapabilities(input.catalogCapabilities, {}),
    }
  }

  const models = extractModelIds(payload)
  const detected = inferCapabilitiesFromModels(models, input.catalogCapabilities)

  return {
    ok: true,
    status: "valid" as const,
    message: models.length
      ? `${models.length} model terdeteksi`
      : "Kunci valid, daftar model kosong",
    models,
    capabilities: mergeCapabilities(input.catalogCapabilities, detected),
  }
}
