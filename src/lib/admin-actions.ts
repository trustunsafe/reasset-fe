"use server";

import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { requireAdmin, requireUser } from "./dal";
import { db, enquiries, ENQUIRY_STATUSES, properties } from "./db";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");

type LoginState = { ok: true } | { ok: false; error: string; attempt: number; email: string } | null;

// No server redirect on success: the client router may hold a cached "signed out → login" redirect
// for /admin, so the form does a full page load instead. React resets the form after an action,
// so the email is echoed back to refill it on failure.
export async function login(prev: LoginState, fd: FormData): Promise<LoginState> {
  try {
    await signIn("credentials", { email: str(fd, "email"), password: str(fd, "password"), turnstile: str(fd, "cf-turnstile-response"), redirect: false });
    return { ok: true };
  } catch (e) {
    if (!(e instanceof AuthError)) throw e;
    const attempt = (prev && !prev.ok ? prev.attempt : 0) + 1;
    return { ok: false, error: "Incorrect email or password.", attempt, email: str(fd, "email").slice(0, 254) };
  }
}

export async function logout() {
  await signOut({ redirectTo: "/admin/login" });
}

export async function updateEnquiryStatus(fd: FormData) {
  await requireUser();
  const status = z.enum(ENQUIRY_STATUSES).parse(str(fd, "status"));
  await db.update(enquiries).set({ status }).where(eq(enquiries.id, z.uuid().parse(str(fd, "id"))));
  refresh();
}

/** DPDP erasure request. */
export async function deleteEnquiry(fd: FormData) {
  await requireAdmin();
  await db.delete(enquiries).where(eq(enquiries.id, z.uuid().parse(str(fd, "id"))));
  refresh();
}

/** Hide a listing from the public site (or show it again). Survives the daily sync. */
export async function setHidden(fd: FormData) {
  await requireUser();
  const id = z.coerce.number().int().positive().parse(str(fd, "id"));
  await db.update(properties).set({ hidden: str(fd, "hidden") === "1" }).where(eq(properties.id, id));
  updateTag("properties");
  refresh();
}
