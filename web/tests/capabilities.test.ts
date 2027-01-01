import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  inferCapabilitiesFromModels,
  mergeCapabilities,
} from "../app/lib/capabilities"

describe("capability detection", () => {
  it("detects vision, tools, and voice from model ids", () => {
    const capabilities = inferCapabilitiesFromModels([
      "gpt-4o",
      "gpt-4o-mini",
      "whisper-1",
      "text-embedding-3-large",
    ])

    assert.equal(capabilities.chat, true)
    assert.equal(capabilities.tools, true)
    assert.equal(capabilities.vision, true)
    assert.equal(capabilities.voice, true)
    assert.equal(capabilities.embeddings, true)
  })

  it("keeps catalog capabilities when models are empty", () => {
    const capabilities = inferCapabilitiesFromModels([], {
      chat: true,
      tools: true,
      vision: false,
    })

    assert.equal(capabilities.chat, true)
    assert.equal(capabilities.tools, true)
    assert.equal(capabilities.vision, false)
  })

  it("merges catalog and detected maps", () => {
    const merged = mergeCapabilities(
      { chat: true, vision: false, voice: false },
      { vision: true, voice: true },
    )

    assert.equal(merged.chat, true)
    assert.equal(merged.vision, true)
    assert.equal(merged.voice, true)
    assert.equal(merged.image, false)
  })
})
