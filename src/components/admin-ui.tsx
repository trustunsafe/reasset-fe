"use client";

import { useState, type ReactNode } from "react";
import { BAANKNET_SEARCH } from "@/lib/baanknet";

/** Submit button that asks for confirmation first (deletes). */
export function ConfirmButton({ message, children, className }: { message: string; children: ReactNode; className?: string }) {
  return (
    <button type="submit" className={className} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}

/** <select> that submits its form on change. */
export function AutoSubmitSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}

/** Copies the BAANKNET Property ID and opens their property search in a new tab; paste the ID there. */
export function BaanknetLink({ uniqueId }: { uniqueId: string | null }) {
  const [copied, setCopied] = useState(false);
  if (!uniqueId) return null;
  return (
    <a
      href={BAANKNET_SEARCH}
      target="_blank"
      rel="noopener noreferrer"
      title={`Copies ${uniqueId}; paste it into BAANKNET's "Search by Bank Property ID" box`}
      onClick={() => navigator.clipboard?.writeText(uniqueId).then(() => setCopied(true), () => {})}
      className="font-semibold whitespace-nowrap"
    >
      {copied ? "ID copied: paste in BAANKNET ↗" : "Copy ID · BAANKNET ↗"}
    </a>
  );
}
