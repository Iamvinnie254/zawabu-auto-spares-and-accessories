import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";

import { embeddedMigrations } from "./embedded-migrations";
import { type Database, schema } from "./schema";
import { seedDatabase } from "./seed";

export type EmbeddedDatabase = {
  db: Database;
  close: () => Promise<void>;
};

export async function createEmbeddedDatabase(
  seed: boolean,
  password: string,
): Promise<EmbeddedDatabase> {
  const client = new PGlite();
  await client.waitReady;

  for (const migration of embeddedMigrations) {
    await client.exec(migration);
  }

  const db = drizzle(client, { schema }) as unknown as Database;
  if (seed) {
    await seedDatabase(db, password);
  }

  return {
    db,
    close: () => client.close(),
  };
}
