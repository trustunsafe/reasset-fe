import type { Metadata } from "next";
import { DM_Sans, Montserrat } from "next/font/google";
import { brand } from "@/lib/brand";
import "./globals.css";

const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: `${brand.name}: Bank auction properties in Delhi NCR`, template: `%s | ${brand.name}` },
  description:
    "Bank auction (SARFAESI) properties across Delhi, Gurugram, Noida, Ghaziabad and Faridabad, updated daily, with expert help to inspect, verify and bid.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${montserrat.variable} ${dmSans.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
