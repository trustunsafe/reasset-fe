import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.ts";

// prepare:false keeps it compatible with transaction poolers (Supabase/Neon pooled URLs).
const g = globalThis as unknown as { pg?: postgres.Sql };
const client = g.pg ?? postgres(process.env.DATABASE_URL!, { max: 5, prepare: false });
if (process.env.NODE_ENV !== "production") g.pg = client; // survive dev hot reloads

export const db = drizzle(client, { schema, casing: "snake_case" });
export * from "./schema.ts";
