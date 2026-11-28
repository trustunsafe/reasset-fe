// Pull NCR listings from BAANKNET into the database once, from your machine.
// Usage: pnpm sync   (uses DATABASE_URL from .env.local or the environment)
import { syncAll } from "../src/lib/sync.ts";

const result = await syncAll(console.log);
console.log(result);
process.exit(result.ok ? 0 : 1);
