import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto"
import { env } from "./env"

function keyBytes() {
  return createHash("sha256").update(env.vaultKey).digest()
}

export function encryptSecret(plain: string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", keyBytes(), iv)
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`
}

export function decryptSecret(payload: string) {
  const [ivHex, tagHex, dataHex] = payload.split(":")
  if (!ivHex || !tagHex || !dataHex) {
    throw new Error("Encrypted payload is invalid")
  }

  const decipher = createDecipheriv("aes-256-gcm", keyBytes(), Buffer.from(ivHex, "hex"))
  decipher.setAuthTag(Buffer.from(tagHex, "hex"))
  return Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]).toString("utf8")
}

export function hintFor(secret: string) {
  const trimmed = secret.trim()
  if (trimmed.length <= 4) {
    return "••••"
  }
  return trimmed.slice(-4)
}

export function hashToken(token: string) {
  return createHash("sha256").update(`${env.sessionSecret}:${token}`).digest("hex")
}
