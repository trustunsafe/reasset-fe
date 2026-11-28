import { bigint, boolean, index, integer, pgEnum, pgTable, real, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const ENQUIRY_STATUSES = ["new", "contacted", "site_visit", "bidding", "closed"] as const;

export const roleEnum = pgEnum("admin_role", ["admin", "agent"]);
export const enquiryStatusEnum = pgEnum("enquiry_status", ENQUIRY_STATUSES);

const ts = (name: string) => timestamp(name, { withTimezone: true });
const createdAt = () => ts("created_at").notNull().defaultNow();

export const adminUsers = pgTable("admin_users", {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(), // stored lowercase
  name: text().notNull(),
  role: roleEnum().notNull().default("agent"),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt(),
});

/**
 * Bank-auction properties synced from BAANKNET by `pnpm sync` (src/lib/sync.ts).
 * id = BAANKNET propertyDetailId. Borrower/guarantor/officer details are deliberately not stored.
 * Column names are explicit because the sync upserts with `excluded.<name>`.
 */
export const properties = pgTable(
  "properties",
  {
    id: integer("id").primaryKey(),
    uniqueId: text("unique_id"),
    heading: text("heading").notNull(),
    category: text("category").notNull(), // Residential, Commercial, Industrial, Agriculture, Other
    subType: text("sub_type"),
    region: text("region").notNull(), // our NCR region slug (src/lib/ncr.ts)
    stateId: integer("state_id").notNull(),
    city: text("city"),
    district: text("district"),
    locality: text("locality"),
    pincode: text("pincode"),
    price: bigint("price", { mode: "number" }), // indicative price, rupees
    reservePrice: bigint("reserve_price", { mode: "number" }), // set once an auction is scheduled
    area: real("area"),
    areaUnit: text("area_unit"),
    builtUpArea: real("built_up_area"),
    rooms: integer("rooms"),
    projectName: text("project_name"),
    possession: text("possession"), // Symbolic / Physical
    ownership: text("ownership"), // Freehold / Leasehold ...
    typeOfAction: text("type_of_action"), // Under SARFAESI ...
    furnished: text("furnished"),
    facing: text("facing"),
    bank: text("bank"),
    branch: text("branch"),
    photos: text("photos").array().notNull().default([]),
    auctionId: integer("auction_id"),
    auctionStart: ts("auction_start"),
    auctionEnd: ts("auction_end"),
    emdStart: ts("emd_start"),
    emdEnd: ts("emd_end"),
    inspectionStart: ts("inspection_start"),
    inspectionEnd: ts("inspection_end"),
    loanAvailable: boolean("loan_available").notNull().default(false),
    listedAt: ts("listed_at"),
    active: boolean("active").notNull().default(true), // false once it drops off BAANKNET
    hidden: boolean("hidden").notNull().default(false), // hidden by our team
    lastSeenAt: ts("last_seen_at").notNull().defaultNow(),
    createdAt: createdAt(),
    updatedAt: ts("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (t) => [index().on(t.region), index().on(t.auctionStart), index().on(t.price), index().on(t.listedAt), index().on(t.stateId, t.lastSeenAt)],
);

export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid().primaryKey().defaultRandom(),
    propertyId: integer("property_id").references(() => properties.id, { onDelete: "set null" }),
    fullName: text("full_name").notNull(),
    mobile: text().notNull(), // 10 digits
    email: text(),
    message: text(),
    consent: boolean().notNull(),
    consentAt: ts("consent_at").notNull(),
    status: enquiryStatusEnum().notNull().default("new"),
    ip: text(), // rate limiting
    userAgent: text("user_agent"),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.createdAt), index().on(t.status), index().on(t.ip, t.createdAt)],
);

export const syncRuns = pgTable("sync_runs", {
  id: serial().primaryKey(),
  startedAt: ts("started_at").notNull().defaultNow(),
  finishedAt: ts("finished_at"),
  ok: boolean(),
  fetched: integer(), // listings read from BAANKNET
  kept: integer(), // NCR listings upserted
  deactivated: integer(),
  error: text(),
});
