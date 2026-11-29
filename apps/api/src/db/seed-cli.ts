import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { seedDatabase } from "./seed";

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL ?? "postgres://zawabu:zawabu@localhost:5432/zawabu_dev";
  const client = postgres(url, { max: 1 });
  try {
    await seedDatabase(drizzle(client), process.env.SEED_USER_PASSWORD ?? "DemoPass123!");
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
