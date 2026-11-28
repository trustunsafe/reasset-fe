// Shared Tailwind class strings for the design-system pieces in the handoff.
export const container = "mx-auto w-full max-w-[1240px] px-6";
export const eyebrow = "text-sm font-semibold uppercase tracking-[0.12em] text-accent";
export const h1 = "m-0 font-heading text-[clamp(34px,4.6vw,54px)] leading-[1.1] font-extrabold text-balance";
export const lead = "m-0 text-lg leading-[1.6] text-body text-pretty";

const btn =
  "inline-flex items-center justify-center rounded-control text-base font-semibold transition-colors px-7 py-4 text-center";
export const btnPrimary = `${btn} bg-brand text-on-brand hover:bg-brand-hover hover:text-on-brand`;
export const btnSecondary = `${btn} border-[1.5px] border-ink bg-white text-ink hover:bg-tint hover:text-ink`;
/** Outline button on the navy hero/CTA panels */
export const btnOnNavy = `${btn} border-[1.5px] border-white/70 bg-transparent text-white hover:bg-white/10 hover:text-white`;

export const field = "flex flex-col gap-1.5 text-sm font-semibold";
export const input =
  "h-[50px] rounded-control border border-line-input bg-white px-3.5 text-base font-normal text-ink";
export const panel = "rounded-panel bg-surface p-[clamp(24px,4vw,44px)]";
export const chip = "rounded-full border px-4 py-2.5 text-[15px] font-semibold transition-colors";
