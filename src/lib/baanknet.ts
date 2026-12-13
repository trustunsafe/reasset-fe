// BAANKNET (baanknet.com, PSB Alliance) public property search: the same JSON endpoint its listing page calls.
// No login. robots.txt allows crawling. We read only what a buyer needs and skip borrower/guarantor/officer fields.
import { regionFor } from "./ncr.ts";

export const BAANKNET_URL = "https://baanknet.com";
const API = `${BAANKNET_URL}/api/v1/property/detail/property-filter`;
// Admin-only. BAANKNET detail pages need a code we don't get, and their search can't be linked to,
// so the admin copies the Property ID and pastes it into this page's search box.
export const BAANKNET_SEARCH = `${BAANKNET_URL}/property-listing`;
export const PAGE_SIZE = 50; // what their own site requests per page, at most

/** The subset of a BAANKNET listing (`_source`) we use. */
export type BaanknetListing = {
  propertyDetailId: number;
  propertyUniqueId?: string | null;
  propertyHeading?: string | null;
  propertyType?: string | null;
  propertySubType?: string | null;
  stateId: number;
  cityName?: string | null;
  districtName?: string | null;
  locality?: string | null;
  pincode?: string | null;
  propertyPrice?: number | string | null;
  auctionPrice?: number | string | null;
  area?: number | null;
  measurementAbb?: string | null;
  builtUpArea?: number | null;
  noOfRoom?: number | null;
  projectName?: string | null;
  propertyPossessionType?: string | null;
  propertyOwnershipType?: string | null;
  propTypeOfAction?: string | null;
  furnishedStatus?: string | null;
  facing?: string | null;
  bankName?: string | null;
  departmentName?: string | null;
  photos?: string[] | null;
  auctionId?: number | null;
  auctionStartTime?: string | null;
  auctionEndTime?: string | null;
  emdStartTime?: string | null;
  emdEndTime?: string | null;
  inspectionStart?: string | null;
  inspectionEnd?: string | null;
  isLoanAvailable?: boolean | null;
  createdOn?: string | null;
};

type Page = { data: { data: { _source: BaanknetListing }[]; total: number; currentPage: number; totalPages: number } };

const str = (s: unknown) => (typeof s === "string" && s.trim() ? s.trim().slice(0, 500) : null);
const num = (n: unknown) => {
  const v = typeof n === "string" ? Number(n) : n;
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null;
};
const rupees = (n: unknown) => {
  const v = num(n);
  return v === null ? null : Math.round(v);
};
const date = (s: unknown) => {
  const d = typeof s === "string" ? new Date(s) : null;
  return d && !Number.isNaN(d.getTime()) ? d : null;
};

/** Maps a BAANKNET listing to a `properties` row, or null when it's outside NCR. */
export function toRow(s: BaanknetListing) {
  const region = regionFor(s.stateId, s.districtName);
  if (!region || !Number.isInteger(s.propertyDetailId)) return null;
  return {
    id: s.propertyDetailId,
    uniqueId: str(s.propertyUniqueId),
    heading: str(s.propertyHeading) ?? [str(s.propertySubType), "in", str(s.cityName)].filter(Boolean).join(" "),
    category: str(s.propertyType) ?? "Other",
    subType: str(s.propertySubType),
    region,
    stateId: s.stateId,
    city: str(s.cityName),
    district: str(s.districtName),
    locality: str(s.locality),
    pincode: str(s.pincode),
    price: rupees(s.propertyPrice),
    reservePrice: rupees(s.auctionPrice),
    area: num(s.area),
    areaUnit: str(s.measurementAbb),
    builtUpArea: num(s.builtUpArea),
    rooms: num(s.noOfRoom),
    projectName: str(s.projectName),
    possession: str(s.propertyPossessionType),
    ownership: str(s.propertyOwnershipType),
    typeOfAction: str(s.propTypeOfAction),
    furnished: str(s.furnishedStatus),
    facing: str(s.facing),
    bank: str(s.bankName),
    branch: str(s.departmentName),
    photos: (s.photos ?? []).filter((p) => typeof p === "string" && p.startsWith("https://")).slice(0, 20),
    auctionId: num(s.auctionId),
    auctionStart: date(s.auctionStartTime),
    auctionEnd: date(s.auctionEndTime),
    emdStart: date(s.emdStartTime),
    emdEnd: date(s.emdEndTime),
    inspectionStart: date(s.inspectionStart),
    inspectionEnd: date(s.inspectionEnd),
    loanAvailable: s.isLoanAvailable === true,
    listedAt: date(s.createdOn),
  };
}
export type PropertyRow = NonNullable<ReturnType<typeof toRow>>;

/** One page of a state's listings, newest first. Retries twice on network/5xx errors. */
export async function fetchPage(stateId: number, page: number) {
  const body = JSON.stringify({ search: { stateId }, sort: { type: "mostrecent" }, range: "", page, limit: PAGE_SIZE });
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", "User-Agent": "Mozilla/5.0 (compatible; ReassetBot/1.0)" },
        body,
        signal: AbortSignal.timeout(30_000),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as Page;
      const d = json.data;
      if (!Array.isArray(d?.data)) throw new Error("Unexpected response shape");
      return { listings: d.data.map((r) => r._source), totalPages: d.totalPages ?? 1 };
    } catch (e) {
      if (attempt >= 3) throw new Error(`BAANKNET state ${stateId} page ${page}: ${(e as Error).message}`);
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}
