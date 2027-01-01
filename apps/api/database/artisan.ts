import { makeMigration, migrate, rollback, seed, status } from "./migrator.js"

const [command, ...args] = process.argv.slice(2)

async function main() {
  switch (command) {
    case "migrate":
      await migrate()
      return
    case "migrate:rollback":
      await rollback()
      return
    case "migrate:status":
      await status()
      return
    case "db:seed": {
      const classFlag = args.find((arg) => arg.startsWith("--class="))
      const className = classFlag?.slice("--class=".length) || "DatabaseSeeder"
      await seed(className)
      return
    }
    case "make:migration":
      await makeMigration(args[0] ?? "")
      return
    default:
      console.log(`Usage:
  pnpm db:migrate
  pnpm db:migrate:rollback
  pnpm db:migrate:status
  pnpm db:seed
  pnpm db:seed -- --class=UserSeeder
  pnpm --filter api artisan make:migration create_posts_table`)
      process.exitCode = command ? 1 : 0
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
