// Brand values for places that can't read the CSS theme (emails, OG image).
// Keep in sync with the @theme block in src/app/globals.css.
export const brand = {
  name: "ReAsset",
  tagline: "Realty · Auction · Investment",
  phones: ["8796561575", "8377935666"], // 10-digit mobiles
  email: "info@reasset.co",
  colors: { indigo: "#292075", sky: "#00B5EF", accent: "#0B6FA4", body: "#4D4C63", muted: "#6A6980", line: "#E2E3EC" },
};

/** "+91 87965 61575" */
export const fmtPhone = (n: string) => `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
