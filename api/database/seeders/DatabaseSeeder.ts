import type { Seeder } from "../types.js"
import RoleSeeder from "./RoleSeeder.js"
import UserSeeder from "./UserSeeder.js"

const seeder: Seeder = {
  async run(db) {
    await RoleSeeder.run(db)
    await UserSeeder.run(db)
  },
}

export default seeder
