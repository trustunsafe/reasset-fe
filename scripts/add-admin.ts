// Add a team member (or reset their password).
// Usage: pnpm admin:add <email> "<Full name>" [admin|agent]
import { randomBytes } from "node:crypto";
import postgres from "postgres";
import { hashPassword } from "../src/lib/password.ts";

const [email, name, role = "agent"] = process.argv.slice(2);
if (!email || !name || !["admin", "agent"].includes(role)) {
  console.error('Usage: pnpm admin:add <email> "<Full name>" [admin|agent]');
  process.exit(1);
}
const sql = postgres(process.env.DATABASE_URL!);
const password = randomBytes(12).toString("base64url");
await sql`
  insert into admin_users (email, name, role, password_hash)
  values (${email.trim().toLowerCase()}, ${name}, ${role}, ${await hashPassword(password)})
  on conflict (email) do update set name = excluded.name, role = excluded.role, password_hash = excluded.password_hash`;
await sql.end();
console.log(`${email} (${role}) saved. Temporary password: ${password}`);
