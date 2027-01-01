import { and, desc, eq } from "drizzle-orm"
import { db } from "./db"
import { decryptSecret, encryptSecret, hintFor } from "./crypto"
import { probeProvider } from "./probe"
import { apiKeys, providers } from "./schema"
import type { AuthUser } from "./auth"

export async function listProviders() {
  return db.select().from(providers).orderBy(providers.name)
}

export async function listKeys(user: AuthUser) {
  const query = db
    .select({
      id: apiKeys.id,
      name: apiKeys.name,
      keyHint: apiKeys.keyHint,
      notes: apiKeys.notes,
      baseUrl: apiKeys.baseUrl,
      lastCheckedAt: apiKeys.lastCheckedAt,
      lastCheckStatus: apiKeys.lastCheckStatus,
      lastCheckMessage: apiKeys.lastCheckMessage,
      detectedModels: apiKeys.detectedModels,
      detectedCapabilities: apiKeys.detectedCapabilities,
      createdAt: apiKeys.createdAt,
      providerName: providers.name,
      providerSlug: providers.slug,
      catalogCapabilities: providers.capabilities,
    })
    .from(apiKeys)
    .innerJoin(providers, eq(apiKeys.providerId, providers.id))

  if (user.role === "admin") {
    return query.orderBy(desc(apiKeys.createdAt))
  }

  return query.where(eq(apiKeys.userId, user.id)).orderBy(desc(apiKeys.createdAt))
}

export async function getKey(user: AuthUser, id: number) {
  const [row] = await db
    .select({
      id: apiKeys.id,
      userId: apiKeys.userId,
      name: apiKeys.name,
      keyHint: apiKeys.keyHint,
      notes: apiKeys.notes,
      baseUrl: apiKeys.baseUrl,
      encryptedKey: apiKeys.encryptedKey,
      lastCheckedAt: apiKeys.lastCheckedAt,
      lastCheckStatus: apiKeys.lastCheckStatus,
      lastCheckMessage: apiKeys.lastCheckMessage,
      detectedModels: apiKeys.detectedModels,
      detectedCapabilities: apiKeys.detectedCapabilities,
      providerId: providers.id,
      providerName: providers.name,
      providerSlug: providers.slug,
      authStyle: providers.authStyle,
      defaultBaseUrl: providers.defaultBaseUrl,
      modelsPath: providers.modelsPath,
      catalogCapabilities: providers.capabilities,
    })
    .from(apiKeys)
    .innerJoin(providers, eq(apiKeys.providerId, providers.id))
    .where(
      user.role === "admin"
        ? eq(apiKeys.id, id)
        : and(eq(apiKeys.id, id), eq(apiKeys.userId, user.id)),
    )
    .limit(1)

  return row ?? null
}

export async function createKey(input: {
  user: AuthUser
  providerId: number
  name: string
  secret: string
  baseUrl?: string
  notes?: string
}) {
  const [created] = await db
    .insert(apiKeys)
    .values({
      userId: input.user.id,
      providerId: input.providerId,
      name: input.name,
      encryptedKey: encryptSecret(input.secret),
      keyHint: hintFor(input.secret),
      baseUrl: input.baseUrl || null,
      notes: input.notes || null,
    })
    .returning({ id: apiKeys.id })

  return created
}

export async function deleteKey(user: AuthUser, id: number) {
  const row = await getKey(user, id)
  if (!row) {
    return false
  }
  await db.delete(apiKeys).where(eq(apiKeys.id, id))
  return true
}

export async function revealKey(user: AuthUser, id: number) {
  const row = await getKey(user, id)
  if (!row) {
    return null
  }
  return decryptSecret(row.encryptedKey)
}

export async function checkKey(user: AuthUser, id: number) {
  const row = await getKey(user, id)
  if (!row) {
    return null
  }

  const secret = decryptSecret(row.encryptedKey)
  const result = await probeProvider({
    authStyle: row.authStyle,
    apiKey: secret,
    baseUrl: row.baseUrl || row.defaultBaseUrl || "",
    modelsPath: row.modelsPath || "/models",
    catalogCapabilities: row.catalogCapabilities ?? {},
  })

  await db
    .update(apiKeys)
    .set({
      lastCheckedAt: new Date(),
      lastCheckStatus: result.status,
      lastCheckMessage: result.message,
      detectedModels: result.models,
      detectedCapabilities: result.capabilities,
      updatedAt: new Date(),
    })
    .where(eq(apiKeys.id, id))

  return result
}

export async function createCustomProvider(input: {
  name: string
  slug: string
  baseUrl: string
  modelsPath?: string
  authStyle?: string
}) {
  const [created] = await db
    .insert(providers)
    .values({
      name: input.name,
      slug: input.slug,
      defaultBaseUrl: input.baseUrl,
      modelsPath: input.modelsPath || "/models",
      authStyle: input.authStyle || "bearer",
      isCustom: true,
      capabilities: {},
    })
    .returning()

  return created
}

export async function vaultStats(user: AuthUser) {
  const [keys, providerRows] = await Promise.all([listKeys(user), listProviders()])
  const valid = keys.filter((key) => key.lastCheckStatus === "valid").length
  const invalid = keys.filter((key) => key.lastCheckStatus === "invalid").length
  return {
    keys: keys.length,
    providers: providerRows.length,
    valid,
    invalid,
    unchecked: keys.length - valid - invalid,
  }
}
