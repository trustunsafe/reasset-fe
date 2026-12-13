import Image from "next/image";
import Link from "next/link";
import navy from "@/assets/logo-navy.png";
import reversed from "@/assets/logo-reversed.png";

// The client's final logo (ReAsset + roof + REALTY · AUCTION · INVESTMENT). Swap the PNGs in src/assets to update it everywhere.
export function Brand({ width = 150, dark = false, priority = false }: { width?: number; dark?: boolean; priority?: boolean }) {
  return (
    <Link href="/" aria-label="ReAsset home" className="inline-flex shrink-0">
      <Image src={dark ? reversed : navy} alt="ReAsset: Realty · Auction · Investment" width={width} priority={priority} />
    </Link>
  );
}
