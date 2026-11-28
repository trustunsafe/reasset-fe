import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PropertyCard } from "@/components/property-card";
import { SearchBar } from "@/components/search-bar";
import { btnOnNavy, btnPrimary, btnSecondary, container, eyebrow } from "@/components/ui";
import { REGIONS } from "@/lib/ncr";
import { HELP, STEPS } from "@/lib/content";
import { stats, upcomingAuctions } from "@/lib/queries";

// The listing sections render per request (still served from the hourly cache) so the build never needs the database.
export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-brand text-white"
        style={{ background: "radial-gradient(ellipse 60% 60% at 70% 40%, #b9834a22, transparent 70%), linear-gradient(#ffffff0a 1px, transparent 1px) 0 0 / 56px 56px, linear-gradient(90deg, #ffffff0a 1px, transparent 1px) 0 0 / 56px 56px, #0e1a33" }}>
        <div className={`${container} flex flex-col gap-8 py-[clamp(56px,9vw,112px)]`}>
          <div className="flex max-w-[820px] flex-col gap-5">
            <div className="text-sm font-semibold tracking-[0.16em] text-gold uppercase">Delhi NCR · Bank auctions</div>
            <h1 className="m-0 font-heading text-[clamp(36px,5.4vw,64px)] leading-[1.06] font-extrabold text-balance">
              Bank auction properties across Delhi NCR.
            </h1>
            <p className="m-0 max-w-[640px] text-[clamp(17px,1.6vw,20px)] leading-[1.6] text-white/80 text-pretty">
              Flats, houses, plots and shops sold by banks under SARFAESI, often below market value. Find one here, and we&apos;ll help you inspect, verify and bid.
            </p>
          </div>
          <SearchBar />
          <Suspense fallback={<div className="h-8" />}>
            <HeroStats />
          </Suspense>
        </div>
      </section>

      <section className={`${container} flex flex-col gap-8 py-[clamp(48px,7vw,88px)]`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className={eyebrow}>Upcoming auctions</div>
            <h2 className="m-0 font-heading text-[clamp(26px,3vw,36px)] font-extrabold">Auctions coming up soon</h2>
          </div>
          <Link href="/properties?upcoming=1" className="font-semibold">View all upcoming auctions →</Link>
        </div>
        <Suspense fallback={<div className={grid}>{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-[360px] rounded-card bg-surface" />)}</div>}>
          <Upcoming />
        </Suspense>
      </section>

      <section className="bg-surface">
        <div className={`${container} flex flex-col gap-8 py-[clamp(48px,7vw,88px)]`}>
          <div className="flex flex-col gap-2">
            <div className={eyebrow}>Browse by area</div>
            <h2 className="m-0 font-heading text-[clamp(26px,3vw,36px)] font-extrabold">Across Delhi NCR</h2>
          </div>
          <Suspense fallback={<Areas />}>
            <AreaCounts />
          </Suspense>
        </div>
      </section>

      <section className={`${container} grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] gap-12 py-[clamp(48px,7vw,88px)]`}>
        <div className="flex flex-col gap-5">
          <div className={eyebrow}>How bank auctions work</div>
          <h2 className="m-0 font-heading text-[clamp(26px,3vw,36px)] font-extrabold text-balance">Four steps from listing to sale certificate.</h2>
          <p className="m-0 text-lg leading-[1.6] text-body">When a borrower defaults, the bank sells the mortgaged property through a public e-auction to recover the loan. Anyone can bid.</p>
          <Link href="/how-it-works" className={`${btnSecondary} self-start`}>Read the full guide</Link>
        </div>
        <ol className="m-0 flex list-none flex-col gap-0 p-0">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-5 border-t border-line py-5 first:border-t-2 first:border-ink">
              <span className="font-heading text-3xl font-extrabold text-gold">{i + 1}</span>
              <div className="flex flex-col gap-1">
                <h3 className="m-0 font-heading text-lg font-bold">{step.title}</h3>
                <p className="m-0 leading-[1.6] text-body">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${container} pb-[clamp(56px,8vw,104px)]`}>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] gap-10 rounded-panel bg-brand p-[clamp(28px,5vw,56px)] text-white">
          <div className="flex flex-col gap-5">
            <div className="text-sm font-semibold tracking-[0.16em] text-gold uppercase">How ReAsset helps</div>
            <h2 className="m-0 font-heading text-[clamp(26px,3vw,36px)] font-extrabold text-balance">Buying at auction is different. We take you through it.</h2>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className={`${btnPrimary} bg-white! text-ink! hover:bg-gold!`}>Talk to an advisor</Link>
              <Link href="/properties" className={btnOnNavy}>Browse properties</Link>
            </div>
          </div>
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {HELP.map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <span className="mt-2 size-2 flex-none rotate-45 bg-gold" aria-hidden />
                <span><strong className="text-white">{t}.</strong> <span className="text-white/75">{d}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

const grid = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-6";

async function HeroStats() {
  await connection();
  const s = await stats();
  if (!s.total) return null;
  return (
    <div className="flex flex-wrap gap-x-10 gap-y-3 text-white/80">
      <span><strong className="font-heading text-2xl text-white">{s.total.toLocaleString("en-IN")}</strong> properties listed</span>
      <span><strong className="font-heading text-2xl text-white">{s.auctions.toLocaleString("en-IN")}</strong> upcoming auctions</span>
      <span><strong className="font-heading text-2xl text-white">{s.banks.length}</strong> banks</span>
    </div>
  );
}

async function Upcoming() {
  await connection();
  const upcoming = await upcomingAuctions(6);
  return upcoming.length ? (
    <div className={grid}>{upcoming.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
  ) : (
    <p className="text-body">New auctions are added regularly. <Link href="/properties">Browse all properties</Link>.</p>
  );
}

async function AreaCounts() {
  await connection();
  return <Areas counts={(await stats()).regions} />;
}

function Areas({ counts }: { counts?: Record<string, number> }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-4">
      {REGIONS.map((r) => (
        <Link key={r.slug} href={`/properties?region=${r.slug}`}
          className="flex flex-col gap-1 rounded-card border border-line bg-white p-5 text-ink hover:border-ink hover:text-ink">
          <span className="font-heading text-lg font-bold">{r.name}</span>
          <span className="text-sm text-body">{counts ? `${(counts[r.slug] ?? 0).toLocaleString("en-IN")} properties` : "\u00a0"}</span>
        </Link>
      ))}
    </div>
  );
}
