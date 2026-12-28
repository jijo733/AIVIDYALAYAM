import { prisma } from "@/lib/db";
import { requireSuperuser } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";

export default async function AuditPage() {
  await requireSuperuser();
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  const actors = await prisma.user.findMany({ where: { id: { in: logs.map((l) => l.actorId).filter(Boolean) as string[] } }, select: { id: true, name: true } });
  const name = new Map(actors.map((a) => [a.id, a.name]));
  return (
    <div>
      <h1 className="text-2xl sm:text-3xl">Activity log</h1>
      <p className="mb-4 mt-1 text-sm text-ink/60">Who verified payments, changed accounts or edited settings (Superuser only).</p>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Details</th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}><td className="whitespace-nowrap text-xs">{formatDateTime(l.createdAt)}</td><td>{l.actorId ? name.get(l.actorId) ?? "?" : "system"}</td><td><span className="chip chip-grey">{l.action}</span></td><td className="text-xs text-ink/70">{l.entity} {l.meta}</td></tr>
            ))}
            {logs.length === 0 && <tr><td colSpan={4} className="text-ink/60">Nothing yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
