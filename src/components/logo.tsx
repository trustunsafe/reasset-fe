import Link from "next/link";

// Logo direction 1a "Roofline": RE[A]SSET with a copper roof over the word and windows in the A.
// Built as live text + inline SVG so it uses the page's Montserrat. `reversed` is the navy-background version (1e).
export function Wordmark({ size, reversed = false, tagline = true }: { size: number; reversed?: boolean; tagline?: boolean }) {
  const letters = reversed ? "#FFFFFF" : "#0E1A33";
  const copper = reversed ? "#C99A62" : "#B9834A";
  const windows = reversed ? "#FFFFFF" : "#B9834A";
  return (
    <span className="inline-flex flex-col gap-[0.16em] font-heading" style={{ fontSize: size, paddingTop: size * 0.34 }}>
      <span className="flex items-baseline leading-none font-extrabold" style={{ color: letters }}>
        <span>RE</span>
        <svg viewBox="0 0 100 100" aria-hidden className="mx-[0.02em] h-[0.7em] w-[0.78em] overflow-visible">
          <polyline points="-115,28 50,-42 215,28" fill="none" stroke={copper} strokeWidth="7" strokeLinejoin="miter" />
          <path d="M0 100 L50 0 L100 100 Z M22 100 L50 44 L78 100 Z" fill={reversed ? copper : letters} fillRule="evenodd" />
          <rect x="43" y="72" width="6" height="6" fill={windows} />
          <rect x="51" y="72" width="6" height="6" fill={windows} />
          <rect x="43" y="80" width="6" height="6" fill={windows} />
          <rect x="51" y="80" width="6" height="6" fill={windows} />
        </svg>
        <span>SSET</span>
      </span>
      {tagline && (
        <span className="flex items-center gap-[0.5em] font-semibold whitespace-nowrap" style={{ fontSize: "0.15em", letterSpacing: "0.12em", color: letters }}>
          <span className="h-px flex-1" style={{ background: copper }} />
          BANK AUCTIONS • PROPERTY ADVISORS
          <span className="h-px flex-1" style={{ background: copper }} />
        </span>
      )}
    </span>
  );
}

export function Brand({ size = 34, reversed = false }: { size?: number; reversed?: boolean }) {
  return (
    <Link href="/" aria-label="Reasset home" className="inline-flex">
      <Wordmark size={size} reversed={reversed} />
    </Link>
  );
}
