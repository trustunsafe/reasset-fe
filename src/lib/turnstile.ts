import "server-only";

/** Verifies a Cloudflare Turnstile token. Skipped (allowed) when no secret is configured, e.g. local dev. */
export async function verifyTurnstile(token: unknown, ip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production") console.error("[turnstile] TURNSTILE_SECRET_KEY not set; spam check skipped");
    return true;
  }
  if (typeof token !== "string" || !token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch (e) {
    console.error("[turnstile] verify failed", e);
    return false;
  }
}
