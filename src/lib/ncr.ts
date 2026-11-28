// Which BAANKNET states we pull, and how their districts map to our NCR regions.
// BAANKNET has no district filter, so the sync pages through each state and keeps these districts.

export const STATES = [
  { id: 9, name: "Delhi" },
  { id: 12, name: "Haryana" },
  { id: 34, name: "Uttar Pradesh" },
] as const;

export const REGIONS = [
  { slug: "delhi", name: "Delhi", districts: [] }, // every district in state 9
  { slug: "gurugram", name: "Gurugram", districts: ["gurugram", "gurgaon"] },
  { slug: "noida", name: "Noida & Greater Noida", districts: ["gautambuddhanagar", "gautambudhnagar"] },
  { slug: "ghaziabad", name: "Ghaziabad", districts: ["ghaziabad"] },
  { slug: "faridabad", name: "Faridabad", districts: ["faridabad"] },
  { slug: "sonipat", name: "Sonipat", districts: ["sonipat", "sonepat"] },
  { slug: "meerut", name: "Meerut", districts: ["meerut"] },
  {
    slug: "other-ncr",
    name: "Rest of NCR",
    districts: ["jhajjar", "rohtak", "rewari", "panipat", "palwal", "nuh", "mewat", "bulandshahr", "hapur", "baghpat", "bagpat"],
  },
] as const;

export type RegionSlug = (typeof REGIONS)[number]["slug"];
export const REGION_SLUGS = REGIONS.map((r) => r.slug) as [RegionSlug, ...RegionSlug[]];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

/** Our region for a BAANKNET listing, or null when it's outside NCR. */
export function regionFor(stateId: number, district: string | null | undefined): RegionSlug | null {
  if (stateId === 9) return "delhi";
  const d = norm(district ?? "");
  return REGIONS.find((r) => (r.districts as readonly string[]).includes(d))?.slug ?? null;
}

export const regionName = (slug: string) => REGIONS.find((r) => r.slug === slug)?.name ?? slug;

export const CATEGORIES = ["Residential", "Commercial", "Industrial", "Agriculture", "Other"] as const;
