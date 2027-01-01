import type { Seeder } from "../types.js"
import ProviderSeeder from "./ProviderSeeder.js"
import RoleSeeder from "./RoleSeeder.js"
import UserSeeder from "./UserSeeder.js"

const seeder: Seeder = {
  async run(db) {
    await RoleSeeder.run(db)
    await UserSeeder.run(db)
    await ProviderSeeder.run(db)
  },
}

export default seeder
