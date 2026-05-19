import { createClient } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

type DB = LibSQLDatabase<typeof schema>;

let instance: DB | undefined;

function getInstance(): DB {
  if (!instance) {
    const client = createClient({
      url: process.env.TURSO_DATABASE_URL!,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    instance = drizzle(client, { schema });
  }
  return instance;
}

// Proxy で遅延初期化 — モジュールロード時ではなくリクエスト時に createClient を実行する
export const db: DB = new Proxy({} as DB, {
  get(_, prop) {
    return Reflect.get(getInstance(), prop);
  },
});
