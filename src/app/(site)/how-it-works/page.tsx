import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, container, eyebrow, h1, lead } from "@/components/ui";
import { HELP, STEPS } from "@/lib/content";

export const metadata: Metadata = {
  title: "How bank auctions work",
  description: "A plain-language guide to buying a bank auction (SARFAESI) property in India: inspection, EMD, bidding and payment.",
};

const FAQ: [string, string][] = [
  ["What is a bank auction property?", "When a borrower stops repaying a loan, the bank can take over the mortgaged property under the SARFAESI Act and sell it through a public e-auction to recover its dues. Anyone, individual or company, can bid."],
  ["Why are they priced lower?", "Banks want to recover their money quickly, so the reserve price is often below market value. The trade-off is that the property is sold “as is where is”: you take it in its current condition, with any dues the sale notice mentions."],
  ["What is the difference between symbolic and physical possession?", "With physical possession, the bank holds the keys and can hand the property over. With symbolic possession, the bank has legal possession but the occupant may still be living there, so getting vacant possession can take longer."],
  ["What is EMD?", "The earnest money deposit, usually around 10% of the reserve price, paid before the deadline to take part. It is refunded if you don't win, and adjusted against the price if you do."],
  ["How do I pay if I win?", "Typically 25% of the bid (including the EMD) right after the auction and the balance within 15 days, though the bank can allow longer. The exact terms are in each sale notice."],
  ["Can I get a home loan for an auction property?", "Yes, many banks lend for auction purchases. Some listings show “bank loan available”. Plan the loan before you bid, because the payment deadlines are short."],
];

export default function HowItWorks() {
  return (
    <div className={`${container} flex flex-col gap-[clamp(48px,7vw,88px)] py-[clamp(40px,7vw,96px)]`}>
      <div className="flex max-w-[860px] flex-col gap-5">
        <div className={eyebrow}>Guide</div>
        <h1 className={h1}>How bank auctions work</h1>
        <p className={lead}>Banks sell properties they have taken over from defaulting borrowers through public e-auctions. It is a transparent, regulated process, but it moves fast and the details matter.</p>
      </div>

      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-6 p-0">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex flex-col gap-3 rounded-card border border-line p-6">
            <span className="font-heading text-4xl font-extrabold text-copper">{i + 1}</span>
            <h2 className="m-0 font-heading text-xl font-bold">{s.title}</h2>
            <p className="m-0 leading-[1.6] text-body">{s.text}</p>
          </li>
        ))}
      </ol>

      <section className="flex max-w-[860px] flex-col gap-2">
        <h2 className="m-0 mb-4 font-heading text-[clamp(24px,2.8vw,32px)] font-extrabold">Common questions</h2>
        {FAQ.map(([q, a]) => (
          <details key={q} className="group border-b border-line py-4">
            <summary className="cursor-pointer list-none font-heading text-lg font-bold marker:hidden">
              <span className="mr-2 inline-block text-copper transition-transform group-open:rotate-45">+</span>{q}
            </summary>
            <p className="m-0 mt-3 leading-[1.7] text-body">{a}</p>
          </details>
        ))}
      </section>

      <section className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-10 rounded-panel bg-surface p-[clamp(28px,5vw,56px)]">
        <div className="flex flex-col gap-4">
          <h2 className="m-0 font-heading text-[clamp(24px,2.8vw,32px)] font-extrabold">Where we come in</h2>
          <p className="m-0 text-lg leading-[1.6] text-body">You can do all of this yourself. If you&apos;d rather have someone experienced alongside you, we help at every step.</p>
          <Link href="/contact" className={`${btnPrimary} self-start`}>Talk to an advisor</Link>
        </div>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {HELP.map(([t, d]) => (
            <li key={t} className="flex gap-3">
              <span className="mt-2 size-2 flex-none rotate-45 bg-copper" aria-hidden />
              <span><strong>{t}.</strong> <span className="text-body">{d}</span></span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
