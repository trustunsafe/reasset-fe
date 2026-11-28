import "server-only";
import { and, asc, count, desc, eq, getTableColumns, gt, ilike, isNotNull, lte, or, sql, type SQL } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, properties } from "./db";
import { CATEGORIES, REGION_SLUGS } from "./ncr";

// Public reads are cached for up to an hour and refreshed right away when an admin edit
// calls updateTag("properties"). After `pnpm sync`, pages catch up within the hour.

export const RESULTS_PER_PAGE = 24;
export const BUDGETS = [25e5, 5e6, 1e7, 2e7, 5e7, 1e8] as const;
export const SORTS = { auction: "Upcoming auctions first", newest: "Newest listings", price_asc: "Price: low to high", price_desc: "Price: high to low" } as const;

type SP = Record<string, string | string[] | undefined>;
const one = (v: SP[string]) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
const oneOf = <T extends string>(list: readonly T[], v: string) => ((list as readonly string[]).includes(v) ? (v as T) : undefined);

export function parseSearch(sp: SP) {
  const max = Number(one(sp.max));
  return {
    region: oneOf(REGION_SLUGS, one(sp.region)),
    category: oneOf(CATEGORIES, one(sp.category)),
    max: (BUDGETS as readonly number[]).includes(max) ? max : undefined,
    bank: one(sp.bank).slice(0, 120) || undefined,
    q: one(sp.q).slice(0, 80) || undefined,
    upcoming: one(sp.upcoming) === "1",
    sort: oneOf(Object.keys(SORTS) as (keyof typeof SORTS)[], one(sp.sort)) ?? "auction",
    page: Math.min(500, Math.max(1, Number.parseInt(one(sp.page)) || 1)),
  };
}
export type Search = ReturnType<typeof parseSearch>;

const visible = and(eq(properties.active, true), eq(properties.hidden, false));
const effectivePrice = sql`coalesce(${properties.reservePrice}, ${properties.price})`;
const upcoming = gt(properties.auctionStart, sql`now()`);

function where(s: Search): SQL | undefined {
  const c: (SQL | undefined)[] = [visible];
  if (s.region) c.push(eq(properties.region, s.region));
  if (s.category) c.push(eq(properties.category, s.category));
  if (s.max) c.push(lte(effectivePrice, s.max));
  if (s.bank) c.push(eq(properties.bank, s.bank));
  if (s.upcoming) c.push(upcoming);
  if (s.q) {
    const like = `%${s.q.replace(/[\\%_]/g, "\\$&")}%`;
    c.push(or(ilike(properties.heading, like), ilike(properties.locality, like), ilike(properties.city, like), ilike(properties.pincode, like), ilike(properties.projectName, like)));
  }
  return and(...c);
}

const order = {
  // Upcoming auctions by date, then everything else newest first.
  auction: [desc(sql`coalesce(${properties.auctionStart} > now(), false)`), asc(properties.auctionStart), desc(properties.listedAt)],
  newest: [desc(properties.listedAt)],
  price_asc: [asc(effectivePrice)],
  price_desc: [sql`${effectivePrice} desc nulls last`],
};

export const cardColumns = {
  id: properties.id, heading: properties.heading, category: properties.category, subType: properties.subType,
  region: properties.region, city: properties.city, locality: properties.locality, price: properties.price,
  reservePrice: properties.reservePrice, area: properties.area, areaUnit: properties.areaUnit, bank: properties.bank,
  photos: properties.photos, auctionStart: properties.auctionStart, possession: properties.possession,
  upcoming: sql<boolean>`coalesce(${properties.auctionStart} > now(), false)`,
};

export async function searchProperties(s: Search) {
  "use cache";
  cacheTag("properties");
  cacheLife("hours");
  const w = where(s);
  const [rows, [{ total }]] = await Promise.all([
    db.select(cardColumns).from(properties).where(w).orderBy(...order[s.sort], asc(properties.id))
      .limit(RESULTS_PER_PAGE).offset((s.page - 1) * RESULTS_PER_PAGE),
    db.select({ total: count() }).from(properties).where(w),
  ]);
  return { rows, total };
}

export async function upcomingAuctions(limit = 6) {
  "use cache";
  cacheTag("properties");
  cacheLife("hours");
  return db.select(cardColumns).from(properties).where(and(visible, upcoming)).orderBy(asc(properties.auctionStart)).limit(limit);
}

export async function getProperty(id: number) {
  "use cache";
  cacheTag("properties");
  cacheLife("hours");
  if (!Number.isInteger(id) || id <= 0 || id > 2_147_483_647) return null;
  const [p] = await db.select({ ...getTableColumns(properties), upcoming: cardColumns.upcoming }).from(properties).where(and(eq(properties.id, id), eq(properties.hidden, false)));
  return p ?? null;
}

export async function stats() {
  "use cache";
  cacheTag("properties");
  cacheLife("hours");
  const [byRegion, [{ auctions }], banks] = await Promise.all([
    db.select({ region: properties.region, n: count() }).from(properties).where(visible).groupBy(properties.region),
    db.select({ auctions: count() }).from(properties).where(and(visible, upcoming)),
    db.selectDistinct({ bank: properties.bank }).from(properties).where(and(visible, isNotNull(properties.bank))).orderBy(properties.bank),
  ]);
  const regions = Object.fromEntries(byRegion.map((r) => [r.region, r.n])) as Record<string, number>;
  return {
    total: Object.values(regions).reduce((a, b) => a + b, 0),
    auctions,
    regions,
    banks: banks.map((b) => b.bank!),
  };
}

export type Card = Awaited<ReturnType<typeof upcomingAuctions>>[number];
