import { CATEGORIES, REGIONS } from "@/lib/ncr";
import { inr } from "@/lib/format";
import { BUDGETS } from "@/lib/queries";
import { btnPrimary } from "./ui";

const select = "h-[52px] w-full rounded-control border border-line-input bg-white px-3 text-base text-ink";
const lbl = "flex flex-1 basis-[180px] flex-col gap-1.5 text-left text-xs font-semibold tracking-[0.08em] text-body uppercase";

/** Home hero search: a plain GET form to /properties, no JS needed. */
export function SearchBar() {
  return (
    <form action="/properties" className="flex flex-wrap items-end gap-3 rounded-panel bg-white p-4 shadow-[0_20px_50px_rgba(0,0,0,0.25)]">
      <label className={lbl}>Area
        <select name="region" className={select} defaultValue="">
          <option value="">All of Delhi NCR</option>
          {REGIONS.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
        </select>
      </label>
      <label className={lbl}>Property type
        <select name="category" className={select} defaultValue="">
          <option value="">Any type</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <label className={lbl}>Budget
        <select name="max" className={select} defaultValue="">
          <option value="">Any budget</option>
          {BUDGETS.map((b) => <option key={b} value={b}>Up to {inr(b)}</option>)}
        </select>
      </label>
      <button type="submit" className={`${btnPrimary} h-[52px] flex-1 basis-[160px] py-0!`}>Search</button>
    </form>
  );
}
