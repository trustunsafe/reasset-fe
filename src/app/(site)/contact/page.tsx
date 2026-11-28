import type { Metadata } from "next";
import { EnquiryForm } from "@/components/enquiry-form";
import { container, eyebrow } from "@/components/ui";
import { brand, fmtPhone } from "@/lib/brand";

export const metadata: Metadata = { title: "Contact us" };

export default function ContactPage() {
  return (
    <section className={`${container} grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] gap-12 py-[clamp(40px,7vw,80px)]`}>
      <div className="flex flex-col gap-6">
        <div className={eyebrow}>Contact us</div>
        <h1 className="m-0 font-heading text-[clamp(32px,4.4vw,48px)] leading-[1.1] font-extrabold">Talk to an advisor.</h1>
        <p className="m-0 text-lg leading-[1.6] text-body">Tell us the area, budget and type of property you&apos;re after, or ask about a specific listing. We&apos;ll call you back.</p>
        <div className="flex flex-col gap-1.5 border-t border-line pt-5">
          <span className="text-sm text-muted">Email us</span>
          <a href={`mailto:${brand.email}`} className="text-xl font-semibold">{brand.email}</a>
        </div>
        <div className="flex flex-col gap-1.5 border-t border-line pt-5">
          <span className="text-sm text-muted">Call us</span>
          {brand.phones.map((n) => (
            <a key={n} href={`tel:+91${n}`} className="text-xl font-semibold">{fmtPhone(n)}</a>
          ))}
        </div>
        {/* TODO(client): office address. */}
      </div>
      <div className="rounded-panel bg-surface p-[clamp(24px,4vw,40px)]">
        <EnquiryForm />
      </div>
    </section>
  );
}
