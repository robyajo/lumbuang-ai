import assert from "node:assert/strict"
import { describe, it } from "node:test"

process.env.VAULT_ENCRYPTION_KEY ??= "test-vault-key-for-unit-tests"
process.env.DATABASE_URL ??= "postgresql://user:pass@localhost:5432/db"

const { decryptSecret, encryptSecret, hintFor } = await import("../app/.server/crypto")
const { hashPassword, verifyPassword } = await import("../app/.server/password")

describe("vault crypto", () => {
  it("encrypts and decrypts an api key", () => {
    const secret = "sk-live-example-1234"
    const encrypted = encryptSecret(secret)

    assert.notEqual(encrypted, secret)
    assert.equal(decryptSecret(encrypted), secret)
    assert.equal(hintFor(secret), "1234")
  })

  it("hashes and verifies passwords", async () => {
    const hashed = await hashPassword("Admin123!")
    assert.equal(await verifyPassword("Admin123!", hashed), true)
    assert.equal(await verifyPassword("wrong", hashed), false)
  })
})
