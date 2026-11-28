import { revalidateTag } from "next/cache";
import { syncAll } from "@/lib/sync";

// Vercel Cron calls this daily (vercel.json) with "Authorization: Bearer $CRON_SECRET".
export const maxDuration = 300; // a full pass is ~120 requests with pauses

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const result = await syncAll((m) => console.info(`[sync] ${m}`));
  revalidateTag("properties", "max");
  return Response.json(result, { status: result.ok ? 200 : 502 });
}
