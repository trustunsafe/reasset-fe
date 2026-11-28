// BAANKNET → Postgres sync. Run manually with `pnpm sync`.
// ponytail: manual for now; schedule it (Vercel Cron route or GitHub Action calling syncAll) when listings must stay fresh.
import { and, eq, getTableColumns, lt, sql } from "drizzle-orm";
import { fetchPage, toRow, type PropertyRow } from "./baanknet.ts";
import { db, properties, syncRuns } from "./db/index.ts";
import { STATES } from "./ncr.ts";

const PAUSE_MS = 400; // be polite: one request at a time

// On conflict, refresh everything BAANKNET owns; keep our own flags (hidden) and createdAt.
const cols = getTableColumns(properties);
const refreshed = Object.fromEntries(
  (Object.keys(cols) as (keyof typeof cols)[])
    .filter((k) => !["id", "hidden", "createdAt"].includes(k))
    .map((k) => [k, sql.raw(`excluded."${cols[k].name}"`)]),
);

export async function upsert(rows: PropertyRow[], seenAt: Date) {
  if (!rows.length) return;
  await db
    .insert(properties)
    .values(rows.map((r) => ({ ...r, active: true, lastSeenAt: seenAt })))
    .onConflictDoUpdate({ target: properties.id, set: { ...refreshed, updatedAt: seenAt } });
}

export async function syncAll(log: (msg: string) => void = () => {}) {
  const started = new Date();
  const [run] = await db.insert(syncRuns).values({ startedAt: started }).returning({ id: syncRuns.id });
  let fetched = 0, kept = 0, deactivated = 0;
  const errors: string[] = [];

  for (const state of STATES) {
    try {
      let totalPages = 1;
      for (let page = 1; page <= totalPages; page++) {
        const res = await fetchPage(state.id, page);
        totalPages = res.totalPages;
        // Same id can appear on two pages if a listing is added mid-sync; dedupe per batch.
        const rows = [...new Map(res.listings.map(toRow).filter((r) => r !== null).map((r) => [r.id, r])).values()];
        await upsert(rows, started);
        fetched += res.listings.length;
        kept += rows.length;
        if (page % 10 === 0 || page === totalPages) log(`${state.name}: page ${page}/${totalPages}, ${kept} NCR listings so far`);
        await new Promise((r) => setTimeout(r, PAUSE_MS));
      }
      // Only after a complete pass of this state: anything not seen has been withdrawn or sold.
      const gone = await db
        .update(properties)
        .set({ active: false })
        .where(and(eq(properties.stateId, state.id), eq(properties.active, true), lt(properties.lastSeenAt, started)))
        .returning({ id: properties.id });
      deactivated += gone.length;
    } catch (e) {
      errors.push((e as Error).message);
      log(`${state.name} failed: ${(e as Error).message}`);
    }
  }

  const result = { ok: errors.length === 0, fetched, kept, deactivated, error: errors.join("; ") || null };
  await db.update(syncRuns).set({ ...result, finishedAt: new Date() }).where(eq(syncRuns.id, run.id));
  return result;
}
