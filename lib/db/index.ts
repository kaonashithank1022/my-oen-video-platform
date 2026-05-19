import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

// TURSO_DATABASE_URL が未設定のとき（ビルド時など）はインメモリ SQLite にフォールバックして
// createClient がスローしないようにする。実際のデータアクセスには Vercel の環境変数が必要。
const client = createClient({
  url: process.env.TURSO_DATABASE_URL ?? "file::memory:",
  authToken: process.env.TURSO_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
