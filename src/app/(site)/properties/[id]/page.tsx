import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { EnquiryForm } from "@/components/enquiry-form";
import { AuctionBadge, priceOf, PropertyPhoto } from "@/components/property-card";
import { container } from "@/components/ui";
import { listingUrl } from "@/lib/baanknet";
import { fmtDate, inr, inrFull } from "@/lib/format";
import { regionName } from "@/lib/ncr";
import { getProperty } from "@/lib/queries";

export async function generateMetadata({ params }: PageProps<"/properties/[id]">): Promise<Metadata> {
  const p = await getProperty(Number((await params).id));
  if (!p) return { title: "Property not found" };
  const price = priceOf(p);
  return {
    title: p.heading,
    description: `${p.subType ?? p.category} in ${p.city ?? regionName(p.region)}${price ? `, ${price.label.toLowerCase()} ${inr(price.value)}` : ""}. Bank auction by ${p.bank ?? "a bank"}.`,
    ...(p.active ? {} : { robots: { index: false } }),
  };
}

export default function PropertyPage({ params }: PageProps<"/properties/[id]">) {
  return (
    <Suspense fallback={<div className={`${container} h-[70vh]`} aria-busy />}>
      <Detail params={params} />
    </Suspense>
  );
}

const area = (n: number | null, unit: string | null) => (n ? `${n.toLocaleString("en-IN")} ${unit ?? ""}`.trim() : null);

async function Detail({ params }: { params: PageProps<"/properties/[id]">["params"] }) {
  const p = await getProperty(Number((await params).id));
  if (!p) notFound();
  const price = priceOf(p);
  const place = [p.locality, p.city, p.district !== p.city ? p.district : null, p.pincode].filter(Boolean).join(", ");

  const facts: [string, ReactNode][] = (
    [
      ["Type", [p.category, p.subType].filter(Boolean).join(" · ")],
      ["Area", area(p.area, p.areaUnit)],
      ["Built-up area", area(p.builtUpArea, p.areaUnit)],
      ["Rooms", p.rooms],
      ["Project", p.projectName],
      ["Possession", p.possession],
      ["Ownership", p.ownership],
      ["Furnishing", p.furnished],
      ["Facing", p.facing],
      ["Sale under", p.typeOfAction],
      ["Bank", p.bank],
      ["Branch", p.branch],
      ["BAANKNET ID", p.uniqueId ?? String(p.id)],
    ] as [string, ReactNode][]
  ).filter(([, v]) => v !== null && v !== undefined && v !== "");

  const schedule: [string, string][] = (
    [
      ["EMD window", p.emdStart && p.emdEnd ? `${fmtDate(p.emdStart)} to ${fmtDate(p.emdEnd)}` : p.emdEnd && `Until ${fmtDate(p.emdEnd)}`],
      ["Inspection", p.inspectionStart && p.inspectionEnd ? `${fmtDate(p.inspectionStart)} to ${fmtDate(p.inspectionEnd)}` : p.inspectionStart && fmtDate(p.inspectionStart)],
      ["Auction starts", p.auctionStart && fmtDate(p.auctionStart)],
      ["Auction ends", p.auctionEnd && fmtDate(p.auctionEnd)],
    ] as [string, string | null][]
  ).filter((r): r is [string, string] => Boolean(r[1]));

  return (
    <div className={`${container} flex flex-col gap-8 py-[clamp(24px,4vw,44px)]`}>
      <nav className="text-sm text-body">
        <Link href="/properties">Properties</Link> <span aria-hidden>/</span>{" "}
        <Link href={`/properties?region=${p.region}`}>{regionName(p.region)}</Link>
      </nav>

      {!p.active && (
        <div role="status" className="rounded-card border border-line-soft bg-surface p-4 text-strong">
          This property is no longer listed on BAANKNET. It may have been sold or withdrawn. <Link href={`/properties?region=${p.region}`}>See similar properties</Link>.
        </div>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <AuctionBadge at={p.auctionStart} upcoming={p.upcoming} />
          {p.possession && <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-strong">{p.possession} possession</span>}
          {p.loanAvailable && <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-strong">Bank loan available</span>}
        </div>
        <h1 className="m-0 font-heading text-[clamp(26px,3.4vw,40px)] leading-[1.15] font-extrabold text-balance">{p.heading}</h1>
        <p className="m-0 text-lg text-body">{place}</p>
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-3">
            <PropertyPhoto src={p.photos[0]} alt={p.heading} className="aspect-[16/10] w-full rounded-card" />
            {p.photos.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {p.photos.slice(1, 9).map((src, i) => (
                  <a key={src} href={src} target="_blank" rel="noopener noreferrer" aria-label={`Photo ${i + 2}`}>
                    <PropertyPhoto src={src} alt="" className="aspect-[4/3] w-full rounded-control" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {schedule.length > 0 && (
            <section className="flex flex-col gap-4">
              <h2 className="m-0 font-heading text-2xl font-bold">Auction schedule</h2>
              <dl className="m-0 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
                {schedule.map(([k, v]) => (
                  <div key={k} className="flex flex-col gap-1 bg-white p-4 sm:odd:last:col-span-2">
                    <dt className="text-sm text-muted">{k}</dt>
                    <dd className="m-0 font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="m-0 text-sm text-muted">Times are in IST. Missing the EMD deadline means you cannot bid.</p>
            </section>
          )}

          <section className="flex flex-col gap-4">
            <h2 className="m-0 font-heading text-2xl font-bold">Property details</h2>
            <dl className="m-0 grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-x-8">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line-table py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd className="m-0 text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="flex flex-col gap-3 rounded-card border border-line p-5 text-[15px] leading-[1.6] text-body">
            <p className="m-0">
              <strong className="text-ink">Source:</strong> listed by {p.bank ?? "the bank"} on BAANKNET, the public sector banks&apos; e-auction portal.{" "}
              <a href={listingUrl(p.id)} target="_blank" rel="noopener noreferrer">View the listing and sale notice on BAANKNET ↗</a>
            </p>
            <p className="m-0 text-sm text-muted">
              Details are copied as published and may change. ReAsset is not the seller or auctioneer. Bank auction properties are sold on an
              &ldquo;as is where is&rdquo; basis: verify the title, dues and possession status, and read the bank&apos;s sale notice before you bid.
            </p>
          </section>
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
          <div className="flex flex-col gap-1 rounded-card bg-brand p-6 text-white">
            <span className="text-sm text-white/70">{price?.label ?? "Price"}</span>
            <span className="font-heading text-4xl font-extrabold">{price ? inr(price.value) : "On request"}</span>
            {price && <span className="text-sm text-white/70">{inrFull(price.value)}</span>}
            {price?.label === "Indicative price" && <span className="mt-2 text-xs leading-[1.5] text-white/60">The bank declares the final reserve price when it schedules the auction.</span>}
          </div>
          <div className="flex flex-col gap-4 rounded-card border border-line bg-white p-6">
            <div className="flex flex-col gap-1">
              <h2 className="m-0 font-heading text-xl font-bold">Interested in this property?</h2>
              <p className="m-0 text-[15px] text-body">Our advisors can arrange a site visit, check the papers and help you bid.</p>
            </div>
            <EnquiryForm propertyId={p.id} />
          </div>
        </aside>
      </div>
    </div>
  );
}
