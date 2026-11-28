"use server";

import { and, count, eq, gt } from "drizzle-orm";
import { headers } from "next/headers";
import { after } from "next/server";
import { db, enquiries, properties } from "./db";
import { enquiryAckEmail, sendWithRetry, teamEmail, teamRecipients } from "./email";
import { inr } from "./format";
import { verifyTurnstile } from "./turnstile";
import { enquirySchema, firstError } from "./validation";

type Result = { ok: true; firstName: string } | { ok: false; error: string };

const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };
const GENERIC = "Something went wrong. Please try again, or email info@reasset.co.";

async function requestMeta() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  return { ip, userAgent: h.get("user-agent")?.slice(0, 500) ?? null };
}

/** Per-IP limit, counted from the table itself so it works across serverless instances. */
async function tooMany(ip: string | null) {
  if (!ip) return false;
  const since = new Date(Date.now() - RATE_LIMIT.windowMs);
  const [{ n }] = await db.select({ n: count() }).from(enquiries).where(and(eq(enquiries.ip, ip), gt(enquiries.createdAt, since)));
  return n >= RATE_LIMIT.max;
}

const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] || "there";
const siteUrl = () => process.env.SITE_URL ?? "http://localhost:3000";

export async function submitEnquiry(input: unknown, turnstileToken: unknown): Promise<Result> {
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed)! };
  try {
    const meta = await requestMeta();
    if (!(await verifyTurnstile(turnstileToken, meta.ip))) return { ok: false, error: "Please complete the verification and try again." };
    if (await tooMany(meta.ip)) return { ok: false, error: "Too many enquiries. Please try again in a few minutes." };

    const d = parsed.data;
    const property = d.propertyId
      ? (await db.select({ id: properties.id, heading: properties.heading, bank: properties.bank, price: properties.price, reservePrice: properties.reservePrice })
          .from(properties).where(eq(properties.id, d.propertyId)))[0]
      : undefined;
    const [row] = await db
      .insert(enquiries)
      .values({
        propertyId: property?.id ?? null, fullName: d.fullName, mobile: d.mobile, email: d.email || null, message: d.message || null,
        consent: true, consentAt: new Date(), ip: meta.ip, userAgent: meta.userAgent,
      })
      .returning({ id: enquiries.id });

    const firstName = firstNameOf(d.fullName);
    const price = property?.reservePrice ?? property?.price;
    after(async () => {
      await Promise.all([
        d.email && sendWithRetry(`enquiry ack ${row.id}`, { to: [d.email], ...enquiryAckEmail(firstName, property?.heading) }),
        sendWithRetry(`enquiry team ${row.id}`, {
          to: teamRecipients(),
          replyTo: d.email || undefined,
          ...teamEmail(
            property ? `New enquiry: ${property.heading}` : "New enquiry",
            [
              ["Name", d.fullName], ["Mobile", d.mobile], ["Email", d.email || "—"],
              ...(property ? [["Property", `${property.heading} (#${property.id})`], ["Bank", property.bank ?? "—"], ["Price", price ? inr(price) : "—"]] as [string, string][] : []),
              ["Message", d.message || "—"],
            ],
            `${siteUrl()}/admin`,
          ),
        }),
      ]);
    });
    return { ok: true, firstName };
  } catch (e) {
    console.error("[enquiry] submit failed:", (e as Error).message);
    return { ok: false, error: GENERIC };
  }
}
