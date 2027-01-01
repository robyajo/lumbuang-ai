import { readdir } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { asc, desc, eq, max, sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { env } from "../src/env.js"
import { createPool } from "../src/db/index.js"
import * as schema from "../src/db/schema.js"
import { migrations } from "../src/db/schema.js"
import type { Database, Migration, Seeder } from "./types.js"

const here = dirname(fileURLToPath(import.meta.url))
const migrationsDir = join(here, "migrations")
const seedersDir = join(here, "seeders")

async function withDatabase<T>(fn: (db: Database) => Promise<T>): Promise<T> {
  const pool = createPool(env.databaseUrlUnpooled)
  const db = drizzle(pool, { schema })

  try {
    return await fn(db)
  } finally {
    await pool.end()
  }
}

async function ensureMigrationsTable(db: Database) {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      migration VARCHAR(255) NOT NULL,
      batch INTEGER NOT NULL,
      CONSTRAINT migrations_migration_unique UNIQUE (migration)
    )
  `)
}

async function listMigrationFiles() {
  const files = await readdir(migrationsDir)
  return files.filter((file) => file.endsWith(".ts")).sort()
}

async function loadMigration(file: string): Promise<Migration> {
  const module = await import(pathToFileURL(join(migrationsDir, file)).href)
  return module.default as Migration
}

async function loadSeeder(name: string): Promise<Seeder> {
  const module = await import(pathToFileURL(join(seedersDir, `${name}.ts`)).href)
  return module.default as Seeder
}

export async function migrate() {
  await withDatabase(async (db) => {
    await ensureMigrationsTable(db)

    const ran = await db.select({ migration: migrations.migration }).from(migrations)
    const ranNames = new Set(ran.map((row) => row.migration))
    const pending = (await listMigrationFiles()).filter((file) => !ranNames.has(file))

    if (pending.length === 0) {
      console.log("Nothing to migrate.")
      return
    }

    const [{ value: currentBatch }] = await db
      .select({ value: max(migrations.batch) })
      .from(migrations)
    const batch = (currentBatch ?? 0) + 1

    for (const file of pending) {
      const migration = await loadMigration(file)
      console.log(`Migrating: ${file}`)
      await migration.up(db)
      await db.insert(migrations).values({ migration: file, batch })
      console.log(`Migrated:  ${file}`)
    }
  })
}

export async function rollback() {
  await withDatabase(async (db) => {
    await ensureMigrationsTable(db)

    const [{ value: currentBatch }] = await db
      .select({ value: max(migrations.batch) })
      .from(migrations)

    if (!currentBatch) {
      console.log("Nothing to rollback.")
      return
    }

    const batchRows = await db
      .select()
      .from(migrations)
      .where(eq(migrations.batch, currentBatch))
      .orderBy(desc(migrations.id))

    for (const row of batchRows) {
      const migration = await loadMigration(row.migration)
      console.log(`Rolling back: ${row.migration}`)
      await migration.down(db)
      await db.delete(migrations).where(eq(migrations.id, row.id))
      console.log(`Rolled back:  ${row.migration}`)
    }
  })
}

export async function status() {
  await withDatabase(async (db) => {
    await ensureMigrationsTable(db)

    const ran = await db.select().from(migrations).orderBy(asc(migrations.id))
    const ranMap = new Map(ran.map((row) => [row.migration, row.batch]))
    const files = await listMigrationFiles()

    if (files.length === 0) {
      console.log("No migrations found.")
      return
    }

    for (const file of files) {
      const batch = ranMap.get(file)
      const state = batch ? `Ran (batch ${batch})` : "Pending"
      console.log(`${state.padEnd(16)} ${file}`)
    }
  })
}

export async function seed(className = "DatabaseSeeder") {
  await withDatabase(async (db) => {
    const seeder = await loadSeeder(className)
    console.log(`Seeding: ${className}`)
    await seeder.run(db)
    console.log(`Seeded:  ${className}`)
  })
}

export async function makeMigration(name: string) {
  if (!name) {
    throw new Error("Migration name is required")
  }

  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace("T", "_")
    .slice(0, 15)

  const file = `${stamp}_${name}.ts`
  const contents = `import { sql } from "drizzle-orm"
import type { Migration } from "../types.js"

const migration: Migration = {
  async up(db) {
    await db.execute(sql\`
      --
    \`)
  },

  async down(db) {
    await db.execute(sql\`
      --
    \`)
  },
}

export default migration
`

  const { writeFile } = await import("node:fs/promises")
  await writeFile(join(migrationsDir, file), contents)
  console.log(`Created migration: database/migrations/${file}`)
}
