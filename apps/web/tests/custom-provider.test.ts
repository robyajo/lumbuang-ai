import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { parseCustomProvider, slugifyProvider } from "../app/lib/custom-provider"

function form(values: Record<string, string>) {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) {
    data.set(key, value)
  }
  return data
}

const valid = { providerName: " Gateway Kantor ", providerBaseUrl: "https://llm.example.com/v1" }

describe("custom provider form", () => {
  it("trims values and fills defaults", () => {
    assert.deepEqual(parseCustomProvider(form(valid)), {
      provider: {
        name: "Gateway Kantor",
        baseUrl: "https://llm.example.com/v1",
        modelsPath: "/models",
        authStyle: "bearer",
      },
    })
  })

  it("rejects missing, malformed, oversized, and unknown values", () => {
    const invalid: Record<string, string>[] = [
      { providerName: "" },
      { providerBaseUrl: "" },
      { providerBaseUrl: "llm.example.com/v1" },
      { providerBaseUrl: "file:///etc/passwd" },
      { providerBaseUrl: `https://example.com/${"a".repeat(255)}` },
      { providerName: "a".repeat(121) },
      { providerAuthStyle: "basic" },
    ]
    for (const override of invalid) {
      assert.ok("error" in parseCustomProvider(form({ ...valid, ...override })), JSON.stringify(override))
    }
  })

  it("builds a safe slug from any name", () => {
    assert.equal(slugifyProvider("Gateway Kantor (Prod)"), "gateway-kantor-prod")
    assert.equal(slugifyProvider("Café AI"), "cafe-ai")
    assert.equal(slugifyProvider("模型"), "custom")
    assert.ok(slugifyProvider("a".repeat(120)).length <= 60)
  })
})
