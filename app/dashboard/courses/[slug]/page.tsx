import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle, ExternalLink, FileText, PlayCircle } from "lucide-react";
import { prisma } from "@/lib/db";
import { canManageCourse, requireUser } from "@/lib/auth";
import { toggleProgress } from "@/app/actions/orders";
import { formatDateTime, formatINR } from "@/lib/format";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "My course", robots: { index: false } };

const ICON: Record<string, typeof FileText> = { pdf: FileText, file: FileText, video: PlayCircle, link: ExternalLink };

export default async function CourseViewer({ params }: { params: { slug: string } }) {
  const user = await requireUser(`/dashboard/courses/${params.slug}`);
  const course = await prisma.course.findUnique({ where: { slug: params.slug }, include: { materials: { orderBy: { sortOrder: "asc" } } } });
  if (!course) notFound();

  const enrolled = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } } });
  const staffView = await canManageCourse(user, course.id);
  if ((!enrolled || enrolled.status !== "active") && !staffView) {
    return (
      <section className="section">
        <div className="container-x max-w-xl text-center">
          <div className="card"><h1 className="text-2xl">This course is not unlocked yet</h1><p className="mt-2 text-ink/70">Get the study material for {formatINR(course.priceMaterial)} to start learning.</p><Link href={`/courses/${course.slug}`} className="btn btn-primary mt-4">View course</Link></div>
        </div>
      </section>
    );
  }

  const [done, sessions, bookings] = await Promise.all([
    prisma.progress.findMany({ where: { userId: user.id, material: { courseId: course.id } } }),
    prisma.webinarSession.findMany({ where: { courseId: course.id, status: "scheduled", startsAt: { gt: new Date() } }, orderBy: { startsAt: "asc" } }),
    prisma.webinarBooking.findMany({ where: { userId: user.id } }),
  ]);
  const doneSet = new Set(done.map((d) => d.materialId));
  const bookedSet = new Set(bookings.map((b) => b.sessionId));

  return (
    <>
      <PageHeader eyebrow="My course" title={course.title} sub={`${doneSet.size} of ${course.materials.length} lessons completed`} />
      <section className="section">
        <div className="container-x grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <h2 className="mb-4 text-xl">Lessons and materials</h2>
            {course.materials.length === 0 ? (
              <div className="card text-sm text-ink/70">Materials are being prepared. Please check back soon.</div>
            ) : (
              <ul className="space-y-3">
                {course.materials.map((m, i) => {
                  const Icon = ICON[m.type] ?? ExternalLink;
                  const isDone = doneSet.has(m.id);
                  return (
                    <li key={m.id} className="card flex flex-wrap items-center gap-3 !p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={20} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{i + 1}. {m.title}</p>
                        <p className="text-xs uppercase tracking-wide text-ink/50">{m.type}</p>
                      </div>
                      <a href={`/api/materials/${m.id}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">Open</a>
                      {enrolled && (
                        <form action={toggleProgress}>
                          <input type="hidden" name="materialId" value={m.id} />
                          <button className={`btn btn-sm ${isDone ? "btn-ghost !text-emerald-700" : "btn-outline"}`} type="submit" aria-label={isDone ? "Mark as not done" : "Mark as done"}>
                            {isDone ? <CheckCircle2 size={18} /> : <Circle size={18} />} {isDone ? "Done" : "Mark done"}
                          </button>
                        </form>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <aside className="card h-fit">
            <h3>Live webinars</h3>
            {sessions.length === 0 ? <p className="mt-2 text-sm text-ink/70">No upcoming sessions yet.</p> : (
              <ul className="mt-3 space-y-3">
                {sessions.map((x) => (
                  <li key={x.id} className="rounded-xl bg-primary/5 p-3 text-sm">
                    <p className="font-semibold">{x.title}</p>
                    <p className="text-ink/70">{formatDateTime(x.startsAt)}</p>
                    {bookedSet.has(x.id) ? <span className="chip chip-green mt-2">Booked</span> : <Link href="/webinars" className="mt-2 inline-block font-semibold text-primary">Book - {formatINR(x.price ?? course.priceWebinar)}</Link>}
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
