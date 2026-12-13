import Link from "next/link";
import { BaanknetLink } from "@/components/admin-ui";
import { btnPrimary, input } from "@/components/ui";
import { setHidden } from "@/lib/admin-actions";
import { ADMIN_PAGE, lastSyncs, listPropertiesAdmin } from "@/lib/admin-queries";
import { requireUser } from "@/lib/dal";
import { fmtDate, fmtDay, inr } from "@/lib/format";
import { REGIONS, regionName } from "@/lib/ncr";

export const instant = false;

const th = "px-3 py-3 text-left text-xs font-bold tracking-[0.06em] text-body whitespace-nowrap";
const td = "px-3 py-2.5 align-top";
const small = `${input} h-10! text-sm!`;

export default async function AdminProperties({ searchParams }: PageProps<"/admin/properties">) {
  await requireUser();
  const sp = await searchParams;
  const [{ f, rows, total }, syncs] = await Promise.all([listPropertiesAdmin(sp), lastSyncs()]);
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE));
  const link = (page: number) => `/admin/properties?${new URLSearchParams({ ...(f.q && { q: f.q }), ...(f.region && { region: f.region }), ...(f.show && { show: f.show }), page: String(page) })}`;
  const last = syncs[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="m-0 font-heading text-3xl font-extrabold">Properties</h1>
        <div className="text-sm text-body">
          {last ? (
            <>Last sync {fmtDate(last.startedAt)}: {last.finishedAt ? (last.ok ? <span className="text-success">OK</span> : <span className="text-danger">failed</span>) : "running"}
              {last.kept !== null && <> · {last.kept} NCR listings from {last.fetched} read · {last.deactivated} removed</>}
              {last.error && <div className="text-danger">{last.error}</div>}</>
          ) : "No sync has run yet. Run pnpm sync to pull listings from BAANKNET."}
        </div>
      </div>

      <form className="flex flex-wrap items-end gap-3 rounded-card border border-line bg-white p-4 text-sm">
        <label className="flex min-w-[220px] flex-1 flex-col gap-1 font-semibold">Search
          <input name="q" defaultValue={f.q} placeholder="Title, locality, bank, ID, BAANKNET ID or pincode" className={small} />
        </label>
        <label className="flex flex-col gap-1 font-semibold">Area
          <select name="region" defaultValue={f.region ?? ""} className={small}>
            <option value="">All</option>
            {REGIONS.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 font-semibold">Show
          <select name="show" defaultValue={f.show ?? ""} className={small}>
            <option value="">All</option>
            <option value="hidden">Hidden by us</option>
            <option value="inactive">No longer on BAANKNET</option>
          </select>
        </label>
        <button type="submit" className={`${btnPrimary} px-5! py-2.5! text-sm!`}>Filter</button>
        <Link href="/admin/properties" className="py-2.5 font-semibold">Reset</Link>
      </form>

      <div className="overflow-x-auto rounded-card border border-line bg-white">
        <table className="w-full border-collapse text-sm tabular-nums">
          <thead className="bg-surface">
            <tr>{["ID", "PROPERTY", "AREA", "PRICE", "AUCTION", "BANK", "LISTED", ""].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className={`border-t border-line-table ${p.hidden || !p.active ? "text-muted" : ""}`}>
                <td className={`${td} whitespace-nowrap`}>{p.id}{p.uniqueId && <div className="text-xs text-muted">{p.uniqueId}</div>}</td>
                <td className={`${td} min-w-[260px]`}>
                  <Link href={`/properties/${p.id}`} target="_blank">{p.heading}</Link>
                  {!p.active && <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-xs">Off BAANKNET</span>}
                  {p.hidden && <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-xs">Hidden</span>}
                </td>
                <td className={`${td} whitespace-nowrap`}>{p.city ?? regionName(p.region)}</td>
                <td className={`${td} whitespace-nowrap`}>{p.reservePrice ? inr(p.reservePrice) : p.price ? inr(p.price) : "—"}</td>
                <td className={`${td} whitespace-nowrap`}>{p.auctionStart ? fmtDay(p.auctionStart) : "—"}</td>
                <td className={td}>{p.bank ?? "—"}</td>
                <td className={`${td} whitespace-nowrap`}>{p.listedAt ? fmtDay(p.listedAt) : "—"}</td>
                <td className={`${td} flex flex-col items-start gap-1.5`}>
                  <BaanknetLink uniqueId={p.uniqueId} />
                  <form action={setHidden}>
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="hidden" value={p.hidden ? "0" : "1"} />
                    <button type="submit" className="font-semibold whitespace-nowrap text-accent">{p.hidden ? "Show" : "Hide"}</button>
                  </form>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8} className="px-3 py-10 text-center text-muted">No properties match.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-body">
        <span>{total.toLocaleString("en-IN")} properties</span>
        <div className="flex gap-4">
          {f.page > 1 && <Link href={link(f.page - 1)}>← Newer</Link>}
          <span>Page {f.page} of {pages}</span>
          {f.page < pages && <Link href={link(f.page + 1)}>Older →</Link>}
        </div>
      </div>
    </div>
  );
}
