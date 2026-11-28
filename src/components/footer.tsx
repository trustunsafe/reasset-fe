import Link from "next/link";
import { brand, fmtPhone } from "@/lib/brand";
import { REGIONS } from "@/lib/ncr";
import { Brand } from "./logo";

const heading = "text-xs font-bold tracking-[0.12em] text-gold";
const link = "text-white/80 hover:text-white";

export function Footer() {
  return (
    <footer className="bg-footer text-white/80">
      <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-10 px-6 py-14">
        <div className="flex flex-col gap-4">
          <Brand width={170} dark />
          <p className="m-0 max-w-[300px] text-sm leading-[1.6]">Bank auction properties across Delhi NCR, with help to inspect, verify and bid.</p>
        </div>
        <div className="flex flex-col gap-2.5 text-sm">
          <span className={heading}>BROWSE</span>
          {REGIONS.map((r) => (
            <Link key={r.slug} href={`/properties?region=${r.slug}`} className={link}>{r.name}</Link>
          ))}
        </div>
        <div className="flex flex-col gap-2.5 text-sm">
          <span className={heading}>COMPANY</span>
          <Link href="/how-it-works" className={link}>How bank auctions work</Link>
          <Link href="/about" className={link}>About us</Link>
          <Link href="/contact" className={link}>Contact us</Link>
          <Link href="/privacy" className={link}>Privacy Policy</Link>
        </div>
        <div className="flex flex-col gap-2.5 text-sm">
          <span className={heading}>CONTACT</span>
          <a href={`mailto:${brand.email}`} className="text-white hover:text-gold">{brand.email}</a>
          {brand.phones.map((n) => (
            <a key={n} href={`tel:+91${n}`} className="text-white hover:text-gold">{fmtPhone(n)}</a>
          ))}
        </div>
      </div>
      <div className="mx-auto flex max-w-[1240px] flex-col gap-2 border-t border-white/15 px-6 py-6 text-[13px] leading-[1.6] text-white/60">
        <p className="m-0">
          Listings are sourced from <a href="https://baanknet.com" target="_blank" rel="noopener noreferrer" className="text-gold hover:text-white">BAANKNET</a>, the public sector banks&apos; e-auction portal.
          ReAsset is an independent advisor, not a bank or auctioneer. Bids are placed on the bank&apos;s auction portal. Always check the bank&apos;s sale notice before bidding.
        </p>
        <span>© 2026 {brand.name}</span>
      </div>
    </footer>
  );
}
