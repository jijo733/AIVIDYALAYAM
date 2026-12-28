import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Clock, Lock, User as UserIcon } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { startOrder } from "@/app/actions/orders";
import { formatDateTime, formatINR } from "@/lib/format";
import { Flash, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/FormBits";

export const metadata: Metadata = {
  title: "Live AI Webinars",
  description: "Join a live AI training webinar for ₹499 per session. Open to learners who have the ₹199 study material.",
  alternates: { canonical: "/webinars" },
};

export default async function WebinarsPage({ searchParams }: { searchParams: { err?: string; ok?: string } }) {
  const [user, s] = await Promise.all([getCurrentUser(), getSettings()]);
  const sessions = await prisma.webinarSession.findMany({
    where: { status: "scheduled", startsAt: { gt: new Date() }, course: { status: "live" } },
    orderBy: { startsAt: "asc" },
    include: { course: true, teacher: { select: { name: true } }, _count: { select: { bookings: true } } },
  });
  const enrollments = user ? await prisma.enrollment.findMany({ where: { userId: user.id, status: "active" } }) : [];
  const bookings = user ? await prisma.webinarBooking.findMany({ where: { userId: user.id } }) : [];
  const enrolledCourse = new Set(enrollments.map((e) => e.courseId));
  const booked = new Set(bookings.map((b) => b.sessionId));

  return (
    <>
      <PageHeader eyebrow="Live webinars" title="Train live with the founder" sub={`Interactive sessions at ${formatINR(49900)} each. To join, you first need the ${formatINR(19900)} study material of that course, so you come prepared.`} />
      <section className="section">
        <div className="container-x">
          <Flash searchParams={searchParams} />
          {sessions.length === 0 ? (
            <div className="card mx-auto max-w-xl text-center">
              <h3>New sessions are being planned</h3>
              <p className="mt-2 text-ink/70">Get a course&apos;s study material now and we will notify you when the next webinar is scheduled. You can also call {s["contact.phone"]}.</p>
              <Link href="/courses" className="btn btn-primary mt-4">Browse courses</Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {sessions.map((x) => {
                const has = enrolledCourse.has(x.courseId);
                const full = x.capacity > 0 && x._count.bookings >= x.capacity;
                return (
                  <article key={x.id} className="card flex flex-col">
                    <span className="chip w-fit">{x.course.title}</span>
                    <h3 className="mt-3">{x.title}</h3>
                    <ul className="mt-3 space-y-1 text-sm text-ink/75">
                      <li className="flex items-center gap-2"><CalendarDays size={16} className="text-primary" />{formatDateTime(x.startsAt)} IST</li>
                      <li className="flex items-center gap-2"><Clock size={16} className="text-primary" />{x.durationMin} minutes</li>
                      {x.teacher && <li className="flex items-center gap-2"><UserIcon size={16} className="text-primary" />{x.teacher.name}</li>}
                    </ul>
                    <div className="mt-4 flex flex-1 items-end justify-between gap-3">
                      <span className="text-xl font-extrabold text-primary">{formatINR(x.price ?? x.course.priceWebinar)}</span>
                      {booked.has(x.id) ? (
                        <Link href="/dashboard" className="chip chip-green">You are booked</Link>
                      ) : full ? (
                        <span className="chip chip-grey">Session full</span>
                      ) : has ? (
                        <form action={startOrder}>
                          <input type="hidden" name="courseId" value={x.courseId} />
                          <input type="hidden" name="productType" value="webinar" />
                          <input type="hidden" name="sessionId" value={x.id} />
                          <input type="hidden" name="returnTo" value="/webinars" />
                          <SubmitButton className="btn btn-accent btn-sm">Book this session</SubmitButton>
                        </form>
                      ) : (
                        <Link href={`/courses/${x.course.slug}`} className="btn btn-outline btn-sm"><Lock size={14} /> Get material first</Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
