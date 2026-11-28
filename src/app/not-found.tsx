import Link from "next/link";
import { Brand } from "@/components/logo";
import { btnPrimary, eyebrow, h1 } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[760px] flex-col justify-center gap-6 px-6 py-16">
      <Brand width={180} />
      <div className={eyebrow}>PAGE NOT FOUND</div>
      <h1 className={h1}>We couldn&apos;t find that page.</h1>
      <Link href="/" className={`${btnPrimary} self-start`}>Back to home</Link>
    </div>
  );
}
