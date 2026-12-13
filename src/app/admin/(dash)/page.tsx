import Link from "next/link";
import { AutoSubmitSelect, ConfirmButton, BaanknetLink } from "@/components/admin-ui";
import { deleteEnquiry, updateEnquiryStatus } from "@/lib/admin-actions";
import { listEnquiries } from "@/lib/admin-queries";
import { requireUser } from "@/lib/dal";
import { ENQUIRY_STATUSES } from "@/lib/db/schema";
import { fmtDate, label } from "@/lib/format";

export const instant = false;

const pill = (active: boolean) =>
  `rounded-full border px-3.5 py-1.5 font-semibold ${active ? "border-brand bg-brand text-on-brand hover:text-on-brand" : "border-line-input bg-white text-ink"}`;

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin">) {
  const user = await requireUser();
  const { rows, status, counts } = await listEnquiries(await searchParams);
  const all = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="m-0 font-heading text-3xl font-extrabold">Enquiries</h1>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href="/admin" className={pill(!status)}>All · {all}</Link>
        {ENQUIRY_STATUSES.map((s) => (
          <Link key={s} href={`/admin?status=${s}`} className={pill(status === s)}>{label(s)} · {counts[s] ?? 0}</Link>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {rows.map((m) => (
          <div key={m.id} className={`rounded-card border bg-white p-5 ${m.status === "new" ? "border-sky" : "border-line"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <div className="font-semibold">
                  {m.fullName} {m.status === "new" && <span className="ml-1 rounded-full bg-sky px-2 py-0.5 text-xs text-white">New</span>}
                </div>
                <div className="text-sm text-body">
                  <a href={`tel:+91${m.mobile}`}>{m.mobile}</a>
                  {m.email && <> · <a href={`mailto:${m.email}`}>{m.email}</a></>} · {fmtDate(m.createdAt)}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <form action={updateEnquiryStatus}>
                  <input type="hidden" name="id" value={m.id} />
                  <AutoSubmitSelect name="status" defaultValue={m.status} aria-label="Status" className="h-9 rounded-control border border-line-input bg-white px-2 text-sm">
                    {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
                  </AutoSubmitSelect>
                </form>
                {user.role === "admin" && (
                  <form action={deleteEnquiry}>
                    <input type="hidden" name="id" value={m.id} />
                    <ConfirmButton message="Permanently delete this enquiry?" className="text-sm font-semibold text-danger">Delete</ConfirmButton>
                  </form>
                )}
              </div>
            </div>
            {m.propertyId && (
              <div className="mt-3 text-sm">
                Property: <Link href={`/properties/${m.propertyId}`} target="_blank">{m.property ?? `#${m.propertyId}`}</Link>
                {m.bank && <span className="text-muted"> · {m.bank}</span>}
                {m.uniqueId && <span className="text-muted"> · {m.uniqueId} · </span>}
                <BaanknetLink uniqueId={m.uniqueId} />
              </div>
            )}
            {m.message && <p className="m-0 mt-3 whitespace-pre-wrap text-[15px] leading-[1.6] text-strong">{m.message}</p>}
          </div>
        ))}
        {!rows.length && <p className="text-muted">No enquiries yet.</p>}
      </div>
    </div>
  );
}
