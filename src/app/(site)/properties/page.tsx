import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PropertyCard } from "@/components/property-card";
import { btnPrimary, container } from "@/components/ui";
import { inr } from "@/lib/format";
import { CATEGORIES, REGIONS, regionName } from "@/lib/ncr";
import { BUDGETS, parseSearch, RESULTS_PER_PAGE, searchProperties, SORTS, stats, type Search } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Bank auction properties in Delhi NCR",
  description: "Search bank auction properties in Delhi, Gurugram, Noida, Ghaziabad, Faridabad and the rest of NCR by area, type, budget and bank.",
};

const select = "h-11 w-full rounded-control border border-line-input bg-white px-2.5 text-[15px] text-ink";
const lbl = "flex flex-col gap-1 text-xs font-semibold tracking-[0.06em] text-body uppercase";

const qs = (s: Partial<Search>) =>
  new URLSearchParams(
    Object.entries(s)
      .filter(([k, v]) => v !== undefined && v !== "" && v !== false && !(k === "page" && v === 1) && !(k === "sort" && v === "auction"))
      .map(([k, v]) => [k, v === true ? "1" : String(v)]),
  ).toString();

export default function PropertiesPage({ searchParams }: PageProps<"/properties">) {
  return (
    <div className={`${container} flex flex-col gap-6 py-[clamp(28px,4vw,48px)]`}>
      <Suspense fallback={<Skeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/properties">["searchParams"] }) {
  const s = parseSearch(await searchParams);
  const [{ rows, total }, { banks }] = await Promise.all([searchProperties(s), stats()]);
  const pages = Math.max(1, Math.ceil(total / RESULTS_PER_PAGE));
  const title = s.upcoming ? "Upcoming bank auctions" : "Bank auction properties";

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold">
          {title} in {s.region ? regionName(s.region) : "Delhi NCR"}
        </h1>
        <p className="m-0 text-body">{total.toLocaleString("en-IN")} {total === 1 ? "property" : "properties"} · updated daily from BAANKNET</p>
      </div>

      <form className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] items-end gap-3 rounded-card border border-line bg-surface p-4">
        <label className={lbl}>Area
          <select name="region" defaultValue={s.region ?? ""} className={select}>
            <option value="">All of NCR</option>
            {REGIONS.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
          </select>
        </label>
        <label className={lbl}>Type
          <select name="category" defaultValue={s.category ?? ""} className={select}>
            <option value="">Any type</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className={lbl}>Budget
          <select name="max" defaultValue={s.max ?? ""} className={select}>
            <option value="">Any budget</option>
            {BUDGETS.map((b) => <option key={b} value={b}>Up to {inr(b)}</option>)}
          </select>
        </label>
        <label className={lbl}>Bank
          <select name="bank" defaultValue={s.bank ?? ""} className={select}>
            <option value="">Any bank</option>
            {banks.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
        <label className={lbl}>Locality or pincode
          <input name="q" defaultValue={s.q} placeholder="e.g. Dwarka, 201301" className={select} />
        </label>
        <label className={lbl}>Sort
          <select name="sort" defaultValue={s.sort} className={select}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="flex h-11 items-center gap-2 text-[15px] font-medium">
          <input type="checkbox" name="upcoming" value="1" defaultChecked={s.upcoming} className="size-4" />
          Upcoming auctions only
        </label>
        <div className="flex items-center gap-4">
          <button type="submit" className={`${btnPrimary} h-11 flex-1 py-0! text-[15px]!`}>Search</button>
          <Link href="/properties" className="text-[15px] font-semibold">Reset</Link>
        </div>
      </form>

      {rows.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-6">
          {rows.map((p) => <PropertyCard key={p.id} p={p} />)}
        </div>
      ) : (
        <div className="rounded-card border border-line p-10 text-center text-body">
          No properties match these filters. <Link href="/properties">Clear filters</Link> or <Link href="/contact">tell us what you&apos;re looking for</Link> and we&apos;ll alert you.
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-6 py-4 text-[15px]">
          {s.page > 1 ? <Link href={`/properties?${qs({ ...s, page: s.page - 1 })}`}>← Previous</Link> : <span />}
          <span className="text-body">Page {s.page} of {pages}</span>
          {s.page < pages ? <Link href={`/properties?${qs({ ...s, page: s.page + 1 })}`}>Next →</Link> : <span />}
        </nav>
      )}
    </>
  );
}

function Skeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy>
      <div className="h-10 w-2/3 rounded bg-surface" />
      <div className="h-28 rounded-card bg-surface" />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-6">
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-[360px] rounded-card bg-surface" />)}
      </div>
    </div>
  );
}
