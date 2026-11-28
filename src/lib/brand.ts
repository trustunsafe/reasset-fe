// Brand values for places that can't read the CSS theme (emails, OG image).
// Keep in sync with the @theme block in src/app/globals.css.
export const brand = {
  name: "ReAsset",
  tagline: "Bank auctions · Property advisors",
  phones: ["8796561575", "8377935666"], // 10-digit mobiles
  email: "info@reasset.co",
  colors: { navy: "#0E1A33", gold: "#C9971F", cream: "#F7F1E3", accent: "#86620F", body: "#4F5566", muted: "#6B7080", line: "#E4E1DA" },
};

/** "+91 87965 61575" */
export const fmtPhone = (n: string) => `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
