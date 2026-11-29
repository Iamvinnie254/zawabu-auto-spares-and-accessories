import { Global, Inject, Injectable, Module, type OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { createEmbeddedDatabase } from "./embedded";
import { type Database, schema } from "./schema";

export const DATABASE_CLIENT = "DATABASE_CLIENT";
export const DRIZZLE = "DRIZZLE";

type DatabaseClient = {
  db: Database;
  close: () => Promise<void>;
};

@Injectable()
class DatabaseLifecycle implements OnModuleDestroy {
  constructor(@Inject(DATABASE_CLIENT) private readonly client: DatabaseClient) {}

  async onModuleDestroy(): Promise<void> {
    await this.client.close();
  }
}

async function createDatabaseClient(config: ConfigService): Promise<DatabaseClient> {
  const mode =
    config.get<"embedded" | "postgres">("DATABASE_MODE") ??
    (config.get<string>("DATABASE_URL") ? "postgres" : "embedded");

  if (mode === "embedded") {
    const embedded = await createEmbeddedDatabase(
      config.get<string>("SEED_DEMO_DATA") === "true",
      config.getOrThrow<string>("SUPER_ADMIN_PASSWORD"),
    );
    return embedded;
  }

  const url = config.getOrThrow<string>("DATABASE_URL");
  const client = postgres(url, { max: 10 });
  return {
    db: drizzle(client, { schema }) as unknown as Database,
    close: async () => {
      await client.end();
    },
  };
}

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_CLIENT,
      inject: [ConfigService],
      useFactory: createDatabaseClient,
    },
    {
      provide: DRIZZLE,
      inject: [DATABASE_CLIENT],
      useFactory: (client: DatabaseClient) => client.db,
    },
    DatabaseLifecycle,
  ],
  exports: [DATABASE_CLIENT, DRIZZLE],
})
export class DatabaseModule {}
