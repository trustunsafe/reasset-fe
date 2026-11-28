import Link from "next/link";
import { inr, fmtDay } from "@/lib/format";
import { regionName } from "@/lib/ncr";
import type { Card } from "@/lib/queries";

export function PropertyPhoto({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- hotlinked from the BAANKNET CDN
    <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" className={`object-cover ${className}`} />
  ) : (
    <div className={`flex items-center justify-center bg-surface ${className}`} aria-hidden>
      <svg viewBox="0 0 100 100" className="h-1/3 w-1/3 opacity-25"><path d="M0 100 L50 0 L100 100 Z M22 100 L50 44 L78 100 Z" fill="#0E1A33" fillRule="evenodd" /></svg>
    </div>
  );
}

export const priceOf = (p: Pick<Card, "price" | "reservePrice">) =>
  p.reservePrice ? { label: "Reserve price", value: p.reservePrice } : p.price ? { label: "Indicative price", value: p.price } : null;

/** `upcoming` comes from the query (SQL now()), so rendering stays pure and cacheable. */
export function AuctionBadge({ at, upcoming }: { at: Date | null; upcoming: boolean }) {
  if (!at) return null;
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${upcoming ? "bg-copper text-white" : "bg-surface text-muted"}`}>
      {upcoming ? `Auction ${fmtDay(at)}` : "Auction held"}
    </span>
  );
}

export function PropertyCard({ p }: { p: Card }) {
  const price = priceOf(p);
  const place = [p.locality, p.city ?? regionName(p.region)].filter(Boolean).join(", ");
  return (
    <Link href={`/properties/${p.id}`} className="group flex flex-col overflow-hidden rounded-card border border-line bg-white text-ink transition-shadow hover:text-ink hover:shadow-[0_8px_28px_rgba(14,26,51,0.12)]">
      <div className="relative">
        <PropertyPhoto src={p.photos[0]} alt={p.heading} className="aspect-[16/10] w-full" />
        <div className="absolute top-3 left-3 flex gap-2"><AuctionBadge at={p.auctionStart} upcoming={p.upcoming} /></div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="text-xs font-semibold tracking-[0.08em] text-accent uppercase">{p.subType ?? p.category}</div>
        <h3 className="m-0 line-clamp-2 font-heading text-[17px] leading-[1.3] font-bold group-hover:text-accent">{p.heading}</h3>
        <div className="text-sm text-body">{place}</div>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line-table pt-3">
          <div>
            <div className="text-xs text-muted">{price?.label ?? "Price"}</div>
            <div className="font-heading text-xl font-extrabold">{price ? inr(price.value) : "On request"}</div>
          </div>
          {p.bank && <div className="max-w-[55%] text-right text-xs leading-[1.4] text-muted">{p.bank}</div>}
        </div>
      </div>
    </Link>
  );
}
