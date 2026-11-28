import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, btnSecondary, container, eyebrow, h1 } from "@/components/ui";

export const metadata: Metadata = {
  title: "About us",
  description: "ReAsset is a bank auction property advisory with 10+ years of experience in bank auctions, SARFAESI proceedings, legal due diligence and real estate transactions.",
};

// Copy from the client's "About ReAsset" document.
const EXPERTISE: [string, string][] = [
  ["10+ Years of Industry Experience", "Extensive experience in handling bank auction properties offered by banks."],
  ["Bank Auction Property Advisory", "End-to-end guidance from property identification to successful possession."],
  ["Legal Due Diligence & Compliance", "Comprehensive verification of title documents, ownership records, encumbrances, litigation status, and regulatory compliance."],
  ["SARFAESI & Recovery Proceedings Expertise", "Deep understanding of SARFAESI Act procedures, recovery proceedings, and auction regulations."],
  ["Property Valuation & Investment Analysis", "Assessment of market value, investment potential, and risk factors before bidding."],
  ["Auction Participation Support", "Assistance with EMD submission, documentation, bidding strategy, and post-auction formalities."],
  ["Post-Purchase Assistance", "Support for sale certificate processing, possession assistance, mutation, registration, and legal documentation."],
];

const WHY = [
  "10+ Years of Specialized Experience",
  "Expertise in Bank Auctions & Distressed Assets",
  "Strong Legal & Compliance Knowledge",
  "Transparent Property Evaluation",
  "Professional Advisory Team",
  "End-to-End Transaction Support",
];

const EXPERTS = [
  {
    name: "Mr. Rajesh Dahiya",
    role: "Founder and Managing Partner",
    bio: [
      "A dedicated banking and recovery professional with more than 10 years of hands-on experience in SARFAESI Act matters, bank auction processes, loan recovery, and secured asset management. Extensive experience in handling distressed assets, conducting statutory auction procedures, ensuring legal compliance, and facilitating successful property acquisitions.",
      "Recognized for strong domain expertise in asset recovery laws, auction documentation, due diligence, and investor advisory services, helping clients make informed and secure investment decisions in bank auction properties.",
    ],
  },
  {
    name: "Mr. Manoj Kumar",
    role: "Co-Founder and Partner",
    bio: [
      "A highly experienced practicing advocate with over 20 years of distinguished experience in handling a wide range of legal matters before various courts and judicial forums. Known for providing strategic legal advice, effective representation, and practical solutions in complex legal disputes.",
      "Possesses more than 10 years of specialized experience in banking and finance-related matters, including SARFAESI proceedings, debt recovery cases, loan documentation, enforcement actions, and banking litigation. Extensive expertise in representing clients in matters involving secured assets, recovery proceedings, and regulatory compliance.",
      "Also has significant experience in handling property disputes, title verification, civil litigation, land matters, partition suits, ownership conflicts, and real estate transactions. Combines strong legal acumen with a client-focused approach to deliver comprehensive and result-oriented legal services.",
      "Committed to upholding the highest standards of professional ethics while safeguarding the legal and commercial interests of clients.",
    ],
  },
];

const initials = (name: string) => name.replace(/^Mr\.\s*/, "").split(/\s+/).map((w) => w[0]).join("");
const sectionTitle = "m-0 font-heading text-[clamp(26px,3vw,38px)] font-extrabold text-balance";

export default function About() {
  return (
    <>
      <section className={`${container} grid items-end gap-x-16 gap-y-8 py-[clamp(48px,8vw,104px)] lg:grid-cols-[1.2fr_1fr]`}>
        <div className="flex flex-col gap-5">
          <div className={eyebrow}>About us</div>
          <h1 className={h1}>About ReAsset</h1>
          <p className="m-0 text-[clamp(18px,1.7vw,21px)] leading-[1.6] text-strong text-pretty">
            ReAsset is a trusted bank auction property advisory platform specializing in identifying, evaluating, and facilitating the purchase of bank auction and distressed assets across India.
          </p>
          <p className="m-0 text-lg leading-[1.7] text-body text-pretty">
            With more than 10 years of hands-on experience in bank auction properties, legal due diligence, loan recovery matters, SARFAESI proceedings, and real estate transactions, we help investors, homebuyers, and businesses acquire properties with confidence and transparency.
          </p>
        </div>
        <div className="flex items-center gap-6 border-t-2 border-ink pt-6 lg:border-t-0 lg:border-l-2 lg:pt-0 lg:pl-10">
          <span className="font-heading text-[clamp(72px,9vw,120px)] leading-[0.9] font-extrabold text-ink">10+</span>
          <span className="text-lg leading-[1.5] text-strong">years in bank auctions, SARFAESI proceedings and legal due diligence</span>
        </div>
      </section>

      <section className="bg-surface">
        <div className={`${container} flex flex-col gap-8 py-[clamp(48px,7vw,88px)]`}>
          <div className="flex flex-col gap-2">
            <div className={eyebrow}>What we do</div>
            <h2 className={sectionTitle}>Our Expertise</h2>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,330px),1fr))] gap-4">
            {EXPERTISE.map(([title, text]) => (
              <div key={title} className="flex flex-col gap-2 rounded-card border border-line bg-white p-6">
                <span className="mb-1 flex size-8 items-center justify-center rounded-full bg-gold text-sm font-bold text-ink" aria-hidden>✓</span>
                <h3 className="m-0 font-heading text-lg font-bold">{title}</h3>
                <p className="m-0 leading-[1.6] text-body">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${container} py-[clamp(48px,7vw,88px)]`}>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] gap-10 rounded-panel bg-brand p-[clamp(28px,5vw,56px)] text-white">
          <div className="flex flex-col gap-5">
            <div className="text-sm font-semibold tracking-[0.16em] text-gold uppercase">Why choose ReAsset?</div>
            <p className="m-0 font-heading text-[clamp(22px,2.4vw,30px)] leading-[1.35] font-bold text-balance">
              Whether you are a first-time buyer, investor, or corporate entity, ReAsset provides the expertise needed to navigate complex auction procedures and secure the right property at the right value.
            </p>
          </div>
          <ul className="m-0 flex list-none flex-col gap-4 self-center p-0">
            {WHY.map((w) => (
              <li key={w} className="flex items-center gap-3 border-b border-white/15 pb-4 text-[17px] font-semibold last:border-b-0">
                <span className="size-2 flex-none rotate-45 bg-gold" aria-hidden />
                {w}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${container} flex flex-col gap-8 pb-[clamp(56px,8vw,104px)]`}>
        <div className="flex flex-col gap-2">
          <div className={eyebrow}>Our team</div>
          <h2 className={sectionTitle}>Meet Our Experts</h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {EXPERTS.map((e) => (
            <article key={e.name} className="flex flex-col gap-5 rounded-card border border-line p-[clamp(24px,3vw,36px)]">
              <div className="flex items-center gap-4">
                <span className="flex size-16 flex-none items-center justify-center rounded-full bg-brand font-heading text-xl font-bold text-gold" aria-hidden>
                  {initials(e.name)}
                </span>
                <div className="flex flex-col gap-0.5">
                  <h3 className="m-0 font-heading text-xl font-bold">{e.name}</h3>
                  <span className="text-[15px] font-semibold text-accent">{e.role}</span>
                </div>
              </div>
              {e.bio.map((para) => <p key={para.slice(0, 40)} className="m-0 leading-[1.7] text-body">{para}</p>)}
            </article>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 pt-4">
          <Link href="/contact" className={btnPrimary}>Talk to an advisor</Link>
          <Link href="/properties" className={btnSecondary}>Browse properties</Link>
        </div>
      </section>
    </>
  );
}
