import "server-only";
import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db, enquiries, ENQUIRY_STATUSES, properties, syncRuns } from "./db";
import { REGION_SLUGS } from "./ncr";

type SP = Record<string, string | string[] | undefined>;
const one = (v: SP[string]) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
const oneOf = <T extends string>(list: readonly T[], v: string) => ((list as readonly string[]).includes(v) ? (v as T) : undefined);
const like = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;

// ponytail: newest 200 only; add paging when the inbox outgrows that.
export async function listEnquiries(sp: SP) {
  const status = oneOf(ENQUIRY_STATUSES, one(sp.status));
  const [rows, counts] = await Promise.all([
    db.select({
      id: enquiries.id, fullName: enquiries.fullName, mobile: enquiries.mobile, email: enquiries.email, message: enquiries.message,
      status: enquiries.status, createdAt: enquiries.createdAt, propertyId: enquiries.propertyId, property: properties.heading, bank: properties.bank, uniqueId: properties.uniqueId,
    })
      .from(enquiries).leftJoin(properties, eq(enquiries.propertyId, properties.id))
      .where(status ? eq(enquiries.status, status) : undefined).orderBy(desc(enquiries.createdAt)).limit(200),
    db.select({ status: enquiries.status, n: count() }).from(enquiries).groupBy(enquiries.status),
  ]);
  return { rows, status, counts: Object.fromEntries(counts.map((r) => [r.status, r.n])) as Record<string, number> };
}

export const ADMIN_PAGE = 50;

export async function listPropertiesAdmin(sp: SP) {
  const f = { q: one(sp.q).slice(0, 80), region: oneOf(REGION_SLUGS, one(sp.region)), show: oneOf(["hidden", "inactive"] as const, one(sp.show)), page: Math.max(1, Number.parseInt(one(sp.page)) || 1) };
  const c: (SQL | undefined)[] = [];
  if (f.region) c.push(eq(properties.region, f.region));
  if (f.show === "hidden") c.push(eq(properties.hidden, true));
  if (f.show === "inactive") c.push(eq(properties.active, false));
  if (f.q) c.push(/^\d+$/.test(f.q) ? or(eq(properties.id, Number(f.q)), ilike(properties.pincode, like(f.q))) : or(ilike(properties.uniqueId, like(f.q)), ilike(properties.heading, like(f.q)), ilike(properties.locality, like(f.q)), ilike(properties.bank, like(f.q)), ilike(properties.city, like(f.q))));
  const w = and(...c);
  const [rows, [{ total }]] = await Promise.all([
    db.select({
      id: properties.id, uniqueId: properties.uniqueId, heading: properties.heading, region: properties.region, city: properties.city, price: properties.price, reservePrice: properties.reservePrice,
      auctionStart: properties.auctionStart, bank: properties.bank, active: properties.active, hidden: properties.hidden, listedAt: properties.listedAt,
    }).from(properties).where(w).orderBy(desc(properties.listedAt), desc(properties.id)).limit(ADMIN_PAGE).offset((f.page - 1) * ADMIN_PAGE),
    db.select({ total: count() }).from(properties).where(w),
  ]);
  return { f, rows, total };
}

export async function lastSyncs() {
  return db.select().from(syncRuns).orderBy(desc(syncRuns.startedAt)).limit(5);
}
