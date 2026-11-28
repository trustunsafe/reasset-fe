import Link from "next/link";
import { Brand } from "@/components/logo";
import { requireUser } from "@/lib/dal";
import { logout } from "@/lib/admin-actions";

export const instant = false; // auth-gated, always rendered per request

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireUser();
  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-line-header bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-8">
            <Brand width={120} />
            <nav className="flex gap-6 text-[15px] font-medium">
              <Link href="/admin" className="text-ink hover:text-accent">Enquiries</Link>
              <Link href="/admin/properties" className="text-ink hover:text-accent">Properties</Link>
            </nav>
          </div>
          <form action={logout} className="flex items-center gap-4 text-sm text-body">
            <span>{user.name} · {user.role}</span>
            <button type="submit" className="font-semibold text-accent">Sign out</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-[1400px] px-6 py-8">{children}</main>
    </div>
  );
}
