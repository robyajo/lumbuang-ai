import { relations } from "drizzle-orm"
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  varchar,
} from "drizzle-orm/pg-core"

export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  unique("roles_name_unique").on(table.name),
])

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }),
  googleId: varchar("google_id", { length: 255 }),
  roleId: integer("role_id").notNull().references(() => roles.id),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  rememberToken: varchar("remember_token", { length: 100 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  unique("users_email_unique").on(table.email),
  unique("users_google_id_unique").on(table.googleId),
])

export const migrations = pgTable("migrations", {
  id: serial("id").primaryKey(),
  migration: varchar("migration", { length: 255 }).notNull(),
  batch: integer("batch").notNull(),
}, (table) => [
  unique("migrations_migration_unique").on(table.migration),
])

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: varchar("token_hash", { length: 128 }).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  unique("sessions_token_hash_unique").on(table.tokenHash),
])

export const providers = pgTable("providers", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  website: varchar("website", { length: 255 }),
  docsUrl: varchar("docs_url", { length: 255 }),
  authStyle: varchar("auth_style", { length: 40 }).notNull().default("bearer"),
  defaultBaseUrl: varchar("default_base_url", { length: 255 }),
  modelsPath: varchar("models_path", { length: 255 }).default("/models"),
  isCustom: boolean("is_custom").notNull().default(false),
  capabilities: jsonb("capabilities").$type<Record<string, boolean>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  unique("providers_slug_unique").on(table.slug),
])

export const apiKeys = pgTable("api_keys", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  providerId: integer("provider_id").notNull().references(() => providers.id),
  name: varchar("name", { length: 120 }).notNull(),
  encryptedKey: text("encrypted_key").notNull(),
  keyHint: varchar("key_hint", { length: 16 }).notNull(),
  baseUrl: varchar("base_url", { length: 255 }),
  notes: text("notes"),
  lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
  lastCheckStatus: varchar("last_check_status", { length: 20 }).notNull().default("unknown"),
  lastCheckMessage: text("last_check_message"),
  detectedModels: jsonb("detected_models").$type<string[]>().notNull().default([]),
  detectedCapabilities: jsonb("detected_capabilities").$type<Record<string, boolean>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
})

export const rolesRelations = relations(roles, ({ many }) => ({
  users: many(users),
}))

export const usersRelations = relations(users, ({ one, many }) => ({
  role: one(roles, {
    fields: [users.roleId],
    references: [roles.id],
  }),
  sessions: many(sessions),
  apiKeys: many(apiKeys),
}))

export const providersRelations = relations(providers, ({ many }) => ({
  apiKeys: many(apiKeys),
}))

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  user: one(users, {
    fields: [apiKeys.userId],
    references: [users.id],
  }),
  provider: one(providers, {
    fields: [apiKeys.providerId],
    references: [providers.id],
  }),
}))
