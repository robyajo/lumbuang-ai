export const SITE_NAME = "Lumbuang AI Vault"
export const SITE_DESCRIPTION =
  "Simpan, cek, dan ambil kembali API key AI dari satu tempat. Vault pribadi untuk semua penyedia, termasuk API kustom."
export const DEFAULT_ORIGIN = "https://lumbuang-ai.vercel.app"

type MetaMatch = {
  id?: string
  data?: unknown
  loaderData?: unknown
}

function originFromMatches(matches?: MetaMatch[]) {
  const root = matches?.find((match) => match.id === "root")
  const payload = root?.loaderData ?? root?.data
  if (payload && typeof payload === "object" && "origin" in payload) {
    const origin = (payload as { origin?: unknown }).origin
    if (typeof origin === "string" && origin.length > 0) {
      return origin
    }
  }
  return DEFAULT_ORIGIN
}

export function pageMeta({
  title,
  description = SITE_DESCRIPTION,
  path = "/",
  matches,
  index = true,
}: {
  title: string
  description?: string
  path?: string
  matches?: MetaMatch[]
  index?: boolean
}) {
  const origin = originFromMatches(matches)
  const url = `${origin}${path}`
  const image = `${origin}/og.png`
  const fullTitle = title === SITE_NAME || title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`

  return [
    { title: fullTitle },
    { name: "description", content: description },
    { name: "application-name", content: SITE_NAME },
    { name: "robots", content: index ? "index, follow" : "noindex, nofollow" },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "id_ID" },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: `${SITE_NAME} — vault API key AI` },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
  ]
}
