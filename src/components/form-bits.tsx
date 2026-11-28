import Link from "next/link";
import type { ReactNode } from "react";
import { btnSecondary } from "./ui";

export function Consent({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-start gap-2.5 text-sm leading-[1.5] text-strong">
      <input type="checkbox" required checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-[3px] size-4 flex-none" />
      <span>
        I agree to be contacted by ReAsset via call, SMS, WhatsApp and email. See our <Link href="/privacy">Privacy Policy</Link>.
      </span>
    </label>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return children ? <div role="alert" className="text-sm font-semibold text-danger">{children}</div> : null;
}

export function Success({ title, children, homeButton }: { title: string; children?: ReactNode; homeButton?: boolean }) {
  return (
    <div className="flex flex-col gap-3.5 py-5" role="status">
      <div className="flex size-12 items-center justify-center rounded-full bg-brand text-[22px] text-on-brand" aria-hidden>✓</div>
      <div className="font-heading text-[26px] font-bold">{title}</div>
      {children && <div className="text-[17px] leading-[1.6] text-body">{children}</div>}
      {homeButton && (
        <Link href="/" className={`${btnSecondary} mt-2 self-start px-6! py-3.5! text-[15px]!`}>Back to home</Link>
      )}
    </div>
  );
}
