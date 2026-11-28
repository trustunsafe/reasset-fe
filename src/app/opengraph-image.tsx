import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";

export const alt = `${brand.name}: Bank auction properties in Delhi NCR`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Built from the reversed logo PNG, so swapping src/assets updates the share image too.
export default async function OgImage() {
  const logo = `data:image/png;base64,${(await readFile(join(process.cwd(), "src/assets/logo-reversed.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 96, background: brand.colors.navy, color: brand.colors.cream }}>
        { }
        <img src={logo} width={588} height={266} alt="" />
        <div style={{ marginTop: 64, fontSize: 54, fontWeight: 700, lineHeight: 1.15, maxWidth: 980 }}>Bank auction properties across Delhi NCR, updated daily.</div>
      </div>
    ),
    size,
  );
}
