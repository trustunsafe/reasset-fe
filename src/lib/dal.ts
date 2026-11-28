import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { auth } from "@/auth";
import { adminUsers, db } from "./db";

/** Current team member, re-checked against admin_users on every request (removed users lose access immediately). */
export const requireUser = cache(async () => {
  await connection(); // per-request: Auth.js uses crypto randomness, which can't run during prerender
  const session = await auth();
  const id = session?.user?.id;
  if (!id) redirect("/admin/login");
  const user = await db.query.adminUsers.findFirst({
    where: eq(adminUsers.id, id),
    columns: { id: true, name: true, email: true, role: true },
  });
  if (!user) redirect("/admin/login");
  return user;
});

/** Admin-only operations: deletion (DPDP erasure requests) and bulk CSV export. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("Only admins can do this.");
  return user;
}
