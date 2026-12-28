import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Video } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { homeFor, ORDER_STATUS_LABEL, ROLE_LABEL } from "@/lib/constants";
import { formatDate, formatDateTime, formatINR } from "@/lib/format";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "My dashboard", robots: { index: false } };

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const [enrollments, bookings, orders, progress] = await Promise.all([
    prisma.enrollment.findMany({ where: { userId: user.id, status: "active" }, include: { course: { include: { _count: { select: { materials: true } } } } }, orderBy: { grantedAt: "desc" } }),
    prisma.webinarBooking.findMany({ where: { userId: user.id, status: "confirmed", session: { startsAt: { gt: new Date(Date.now() - 3600_000) }, status: "scheduled" } }, include: { session: { include: { course: true } } }, orderBy: { session: { startsAt: "asc" } } }),
    prisma.order.findMany({ where: { userId: user.id }, include: { course: true }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.progress.findMany({ where: { userId: user.id }, include: { material: { select: { courseId: true } } } }),
  ]);
  const doneByCourse = new Map<string, number>();
  for (const p of progress) doneByCourse.set(p.material.courseId, (doneByCourse.get(p.material.courseId) ?? 0) + 1);

  return (
    <>
      <PageHeader eyebrow={ROLE_LABEL[user.role]} title={`Hello, ${user.name.split(" ")[0]}`} sub="Your courses, live sessions and payments in one place." />
      <section className="section">
        <div className="container-x space-y-10">
          {user.role !== "STUDENT" && (
            <div className="card flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">You are logged in as <strong>{ROLE_LABEL[user.role]}</strong>.</p>
              <Link href={homeFor(user.role)} className="btn btn-primary btn-sm">Go to my {user.role === "TEACHER" ? "teacher" : "admin"} area</Link>
            </div>
          )}

          <div>
            <h2 className="mb-4 flex items-center gap-2 text-xl"><BookOpen className="text-primary" /> My courses</h2>
            {enrollments.length === 0 ? (
              <div className="card text-center">
                <p className="text-ink/70">You have not enrolled in a course yet.</p>
                <Link href="/courses" className="btn btn-primary mt-3">Browse courses</Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {enrollments.map((e) => {
                  const total = e.course._count.materials;
                  const done = Math.min(doneByCourse.get(e.courseId) ?? 0, total);
                  const pct = total ? Math.round((done / total) * 100) : 0;
                  return (
                    <Link key={e.id} href={`/dashboard/courses/${e.course.slug}`} className="card card-hover">
                      <h3>{e.course.title}</h3>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-primary/10"><div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} /></div>
                      <p className="mt-2 text-xs text-ink/60">{done} of {total} lessons done</p>
                      <span className="btn btn-primary btn-sm mt-3">Continue</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h2 className="mb-4 flex items-center gap-2 text-xl"><Video className="text-primary" /> My live sessions</h2>
            {bookings.length === 0 ? (
              <div className="card text-sm text-ink/70">No sessions booked. <Link href="/webinars" className="font-semibold text-primary">See upcoming webinars</Link></div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {bookings.map((b) => (
                  <div key={b.id} className="card">
                    <span className="chip">{b.session.course.title}</span>
                    <h3 className="mt-2">{b.session.title}</h3>
                    <p className="text-sm text-ink/70">{formatDateTime(b.session.startsAt)} IST · {b.session.durationMin} min</p>
                    {b.session.meetingUrl ? (
                      <a href={b.session.meetingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-accent btn-sm mt-3">Join session</a>
                    ) : (
                      <p className="mt-3 text-sm text-ink/60">Meeting link will appear here before the session.</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="mb-4 text-xl">My payments</h2>
            {orders.length === 0 ? (
              <div className="card text-sm text-ink/70">No payments yet.</div>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Order</th><th>Item</th><th>Amount</th><th>Date</th><th>Status</th><th /></tr></thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="font-mono text-xs">{o.ref}</td>
                        <td>{o.course.title} <span className="text-xs text-ink/60">({o.productType === "webinar" ? "webinar" : "material"})</span></td>
                        <td>{formatINR(o.amount)}</td>
                        <td>{formatDate(o.createdAt)}</td>
                        <td><span className={`chip ${o.status === "verified" ? "chip-green" : o.status === "rejected" ? "chip-red" : "chip-amber"}`}>{ORDER_STATUS_LABEL[o.status]}</span></td>
                        <td><Link href={`/pay/${o.ref}`} className="font-semibold text-primary">{o.status === "pending" ? "Pay now" : "View"}</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <p className="text-sm"><Link href="/account" className="font-semibold text-primary">Edit my profile / change password</Link></p>
        </div>
      </section>
    </>
  );
}
