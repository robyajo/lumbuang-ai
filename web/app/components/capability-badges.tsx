import { Badge } from "~/components/ui/badge"

const LABELS: Record<string, string> = {
  chat: "Chat",
  tools: "Tools",
  vision: "Vision",
  voice: "Voice",
  embeddings: "Embeddings",
  image: "Image",
  reasoning: "Reasoning",
  json: "JSON",
}

export function CapabilityBadges({
  capabilities,
}: {
  capabilities: Record<string, boolean> | null | undefined
}) {
  const entries = Object.entries(LABELS)

  return (
    <div className="flex flex-wrap gap-1.5">
      {entries.map(([key, label]) => {
        const enabled = Boolean(capabilities?.[key])
        return (
          <Badge key={key} variant={enabled ? "default" : "outline"}>
            {label}
          </Badge>
        )
      })}
    </div>
  )
}
