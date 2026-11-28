import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";

export const alt = `${brand.name}: Bank auction properties in Delhi NCR`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const { navy, copper } = brand.colors;
const mark = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-120 -50 340 150"><polyline points="-115,28 50,-42 215,28" fill="none" stroke="${copper}" stroke-width="7"/><path d="M0 100 L50 0 L100 100 Z M22 100 L50 44 L78 100 Z" fill="#fff" fill-rule="evenodd"/><rect x="43" y="72" width="6" height="6" fill="${copper}"/><rect x="51" y="72" width="6" height="6" fill="${copper}"/><rect x="43" y="80" width="6" height="6" fill="${copper}"/><rect x="51" y="80" width="6" height="6" fill="${copper}"/></svg>`,
).toString("base64")}`;

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 96, background: navy, color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          { }
          <img src={mark} width={238} height={105} alt="" />
          <div style={{ display: "flex", fontSize: 96, fontWeight: 800, letterSpacing: "0.02em" }}>REASSET</div>
        </div>
        <div style={{ marginTop: 18, fontSize: 26, letterSpacing: "0.14em", color: "#D9B98F" }}>BANK AUCTIONS • PROPERTY ADVISORS</div>
        <div style={{ marginTop: 56, fontSize: 54, fontWeight: 700, lineHeight: 1.15, maxWidth: 980 }}>Bank auction properties across Delhi NCR, updated daily.</div>
      </div>
    ),
    size,
  );
}
