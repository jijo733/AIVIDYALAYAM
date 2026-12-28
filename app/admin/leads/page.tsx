import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

export default async function AdminLeads() {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 300 });
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl">Leads and course requests</h1>
        <a href="/api/admin/export?type=leads" className="btn btn-outline btn-sm">Download CSV</a>
      </div>
      <p className="mb-4 mt-1 text-sm text-ink/60">People who filled the forms on the website. Only message those who ticked consent for marketing.</p>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>When</th><th>Name</th><th>Contact</th><th>From</th><th>Interest</th><th>Consent</th></tr></thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l.id}>
                <td className="whitespace-nowrap text-xs">{formatDateTime(l.createdAt)}</td>
                <td className="font-medium">{l.name}</td>
                <td>{l.email}<br /><span className="text-xs text-ink/60">{l.whatsapp}</span></td>
                <td><span className="chip chip-grey">{l.source || "-"}</span>{l.utmSource && <span className="chip ml-1">{l.utmSource}</span>}</td>
                <td>{l.courseInterest || "-"}</td>
                <td>{l.consent ? <span className="chip chip-green">Yes</span> : <span className="chip chip-grey">No</span>}</td>
              </tr>
            ))}
            {leads.length === 0 && <tr><td colSpan={6} className="text-ink/60">No leads yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
