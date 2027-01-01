import { relations } from "drizzle-orm"
import {
  integer,
  pgTable,
  serial,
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
  password: varchar("password", { length: 255 }).notNull(),
  roleId: integer("role_id").notNull().references(() => roles.id),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  rememberToken: varchar("remember_token", { length: 100 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  unique("users_email_unique").on(table.email),
])

export const migrations = pgTable("migrations", {
  id: serial("id").primaryKey(),
  migration: varchar("migration", { length: 255 }).notNull(),
  batch: integer("batch").notNull(),
}, (table) => [
  unique("migrations_migration_unique").on(table.migration),
])

export const rolesRelations = relations(roles, ({ many }) => ({
  users: many(users),
}))

export const usersRelations = relations(users, ({ one }) => ({
  role: one(roles, {
    fields: [users.roleId],
    references: [roles.id],
  }),
}))
