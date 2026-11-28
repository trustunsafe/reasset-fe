import type { Metadata } from "next";
import { container, eyebrow } from "@/components/ui";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Privacy Policy" };

// TODO(client): draft for review. Replace with the client's approved text and add the grievance officer.
const SECTIONS: [string, string[]][] = [
  ["What we collect", ["When you send an enquiry we collect your name, mobile number, and, if you give them, your email address and message, along with the property you asked about. We also record the time you gave consent, your IP address and browser type, to prevent spam and abuse."]],
  ["Why we use it", ["To call or message you about your enquiry and the properties you are interested in, and to provide our advisory services. We do not sell your information."]],
  ["Who we share it with", ["Our team, and service providers who help us run the website and send email, under confidentiality obligations. We may share information when the law requires it."]],
  ["How long we keep it", ["For as long as we are helping you and for a reasonable period afterwards, unless you ask us to delete it sooner or the law requires us to keep it."]],
  ["Your rights", [`Under the Digital Personal Data Protection Act, 2023, you can ask to see, correct or erase your information, or withdraw consent, by writing to ${brand.email}.`]],
  ["Listings", ["Property listings are taken from sale notices the banks publish on their e-auction portal. We do not publish borrower details."]],
];

export default function Privacy() {
  return (
    <article className={`${container} flex max-w-[860px] flex-col gap-8 py-[clamp(40px,7vw,96px)]`}>
      <div className="flex flex-col gap-3">
        <div className={eyebrow}>Legal</div>
        <h1 className="m-0 font-heading text-[clamp(32px,4.4vw,48px)] font-extrabold">Privacy Policy</h1>
      </div>
      {SECTIONS.map(([title, paras]) => (
        <section key={title} className="flex flex-col gap-3">
          <h2 className="m-0 font-heading text-xl font-bold">{title}</h2>
          {paras.map((t) => <p key={t} className="m-0 text-[17px] leading-[1.7] text-body">{t}</p>)}
        </section>
      ))}
    </article>
  );
}
