import type { Seeder } from "../types.js"
import { providers } from "../../src/db/schema.js"
import { PROVIDER_CATALOG } from "../provider-catalog.js"

const seeder: Seeder = {
  async run(db) {
    for (const item of PROVIDER_CATALOG) {
      await db
        .insert(providers)
        .values({
          slug: item.slug,
          name: item.name,
          website: item.website,
          docsUrl: item.docsUrl,
          authStyle: item.authStyle,
          defaultBaseUrl: item.defaultBaseUrl,
          modelsPath: item.modelsPath,
          isCustom: false,
          capabilities: item.capabilities,
        })
        .onConflictDoNothing({ target: providers.slug })
    }
  },
}

export default seeder
