import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, btnSecondary, container, eyebrow, h1, lead } from "@/components/ui";

export const metadata: Metadata = { title: "About us" };

const row = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-x-12 gap-y-4 border-t border-line-soft py-[clamp(24px,4vw,40px)]";

export default function About() {
  return (
    <div className={`${container} flex flex-col gap-[clamp(40px,6vw,72px)] py-[clamp(40px,7vw,96px)]`}>
      <div className="flex max-w-[860px] flex-col gap-5">
        <div className={eyebrow}>About us</div>
        <h1 className={h1}>Bank auctions, made approachable.</h1>
        <p className={lead}>Reasset brings bank auction properties across Delhi NCR into one place and helps buyers through the process, from the first site visit to the sale certificate.</p>
      </div>
      <div className="flex flex-col">
        <div className={`${row} border-t-2 border-ink`}>
          <h2 className="m-0 font-heading text-2xl font-bold">What we do</h2>
          <p className="m-0 text-lg leading-[1.6] text-strong">Bank auctions, realty and investments. We list properties that banks are selling under SARFAESI, and advise buyers on choosing, verifying and bidding.</p>
        </div>
        <div className={row}>
          <h2 className="m-0 font-heading text-2xl font-bold">Where the listings come from</h2>
          <p className="m-0 text-lg leading-[1.6] text-strong">Every listing is taken from BAANKNET, the e-auction portal run by the public sector banks, and refreshed daily. Each one links back to its original notice.</p>
        </div>
        <div className={`${row} border-b`}>
          <h2 className="m-0 font-heading text-2xl font-bold">Where we work</h2>
          <p className="m-0 text-lg leading-[1.6] text-strong">Delhi, Gurugram, Noida and Greater Noida, Ghaziabad, Faridabad, Sonipat, Meerut and the rest of the National Capital Region.</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/properties" className={btnPrimary}>Browse properties</Link>
        <Link href="/contact" className={btnSecondary}>Contact us</Link>
      </div>
    </div>
  );
}
