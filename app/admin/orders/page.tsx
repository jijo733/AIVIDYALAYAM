import Link from "next/link";
import { prisma } from "@/lib/db";
import { verifyOrderAction, rejectOrderAction } from "@/app/actions/admin";
import { ORDER_STATUS_LABEL } from "@/lib/constants";
import { formatDateTime, formatINR } from "@/lib/format";
import { Flash } from "@/components/ui";

const FILTERS = [
  ["payment_submitted", "To verify"],
  ["pending", "Awaiting payment"],
  ["verified", "Verified"],
  ["rejected", "Rejected"],
  ["", "All"],
];

export default async function AdminOrders({ searchParams }: { searchParams: { status?: string; err?: string; ok?: string } }) {
  const status = searchParams.status ?? "payment_submitted";
  const orders = await prisma.order.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { user: true, course: true, session: true },
  });
  const here = `/admin/orders${status ? `?status=${status}` : "?status="}`;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl">Payments</h1>
        <a href="/api/admin/export?type=orders" className="btn btn-outline btn-sm">Download CSV</a>
      </div>
      <div className="my-4 flex flex-wrap gap-2">
        {FILTERS.map(([v, l]) => (
          <Link key={l} href={`/admin/orders?status=${v}`} className={`btn btn-sm ${status === v ? "btn-primary" : "btn-outline"}`}>{l}</Link>
        ))}
      </div>
      <Flash searchParams={searchParams} />
      <p className="mb-3 text-sm text-ink/60">Always confirm the money in your GPay / bank app before pressing Verify.</p>
      {orders.length === 0 ? <div className="card text-sm text-ink/70">Nothing here.</div> : (
        <div className="table-wrap">
          <table className="table !min-w-[900px]">
            <thead><tr><th>Order</th><th>Student</th><th>Item</th><th>Amount</th><th>UTR / proof</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><span className="font-mono text-xs">{o.ref}</span><br /><span className="text-xs text-ink/60">{formatDateTime(o.createdAt)}</span>
                    {(o.utmSource || o.gclid || o.fbclid) && <><br /><span className="chip chip-grey mt-1">{o.utmSource || (o.gclid ? "google ads" : "meta ads")}</span></>}</td>
                  <td>{o.user.name}<br /><span className="text-xs text-ink/60">{o.user.email}<br />{o.user.phone}</span></td>
                  <td>{o.course.title}<br /><span className="text-xs text-ink/60">{o.productType === "webinar" ? `Webinar${o.session ? ` · ${formatDateTime(o.session.startsAt)}` : ""}` : "Study material"}</span></td>
                  <td className="font-semibold">{formatINR(o.amount)}</td>
                  <td>{o.utr ? <span className="font-mono text-xs">{o.utr}</span> : <span className="text-ink/40">-</span>}
                    {o.screenshotId && <><br /><a href={`/api/media/${o.screenshotId}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-primary">View screenshot</a></>}</td>
                  <td><span className={`chip ${o.status === "verified" ? "chip-green" : o.status === "rejected" ? "chip-red" : "chip-amber"}`}>{ORDER_STATUS_LABEL[o.status]}</span>{o.note && <p className="mt-1 text-xs text-ink/60">{o.note}</p>}</td>
                  <td>
                    {o.status !== "verified" && o.status !== "rejected" && (
                      <div className="flex flex-col gap-2">
                        <form action={verifyOrderAction}><input type="hidden" name="orderId" value={o.id} /><input type="hidden" name="back" value={here} /><button className="btn btn-primary btn-sm w-full" type="submit">Verify</button></form>
                        <form action={rejectOrderAction} className="flex gap-1"><input type="hidden" name="orderId" value={o.id} /><input type="hidden" name="back" value={here} /><input name="note" placeholder="Reason" className="input !min-h-0 !px-2 !py-1 text-xs" /><button className="btn btn-danger btn-sm" type="submit">Reject</button></form>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
