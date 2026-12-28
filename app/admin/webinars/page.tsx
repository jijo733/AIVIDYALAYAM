import { prisma } from "@/lib/db";
import { formatDateTime, formatINR } from "@/lib/format";
import { Flash } from "@/components/ui";
import { CourseTools } from "@/components/CourseTools";

/** All webinar sessions across courses + a quick way to add one (pick the course below). */
export default async function AdminWebinars({ searchParams }: { searchParams: { course?: string; err?: string; ok?: string } }) {
  const [courses, teachers, sessions] = await Promise.all([
    prisma.course.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.user.findMany({ where: { role: "TEACHER", active: true }, select: { id: true, name: true } }),
    prisma.webinarSession.findMany({ orderBy: { startsAt: "desc" }, take: 100, include: { course: true, teacher: { select: { name: true } }, _count: { select: { bookings: true } } } }),
  ]);
  const selected = courses.find((c) => c.id === searchParams.course) ?? courses[0];
  const back = `/admin/webinars?course=${selected?.id ?? ""}`;
  return (
    <div className="space-y-8">
      <h1 className="text-2xl sm:text-3xl">Webinars</h1>
      <Flash searchParams={searchParams} />
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Session</th><th>Course</th><th>When (IST)</th><th>Trainer</th><th>Booked</th><th>Price</th></tr></thead>
          <tbody>
            {sessions.map((x) => (
              <tr key={x.id}>
                <td className="font-medium">{x.title}{x.status === "cancelled" && <span className="chip chip-red ml-2">cancelled</span>}</td>
                <td>{x.course.title}</td><td>{formatDateTime(x.startsAt)}</td><td>{x.teacher?.name ?? "-"}</td>
                <td>{x._count.bookings}{x.capacity > 0 ? ` / ${x.capacity}` : ""}</td><td>{formatINR(x.price ?? x.course.priceWebinar)}</td>
              </tr>
            ))}
            {sessions.length === 0 && <tr><td colSpan={6} className="text-ink/60">No sessions yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {selected && (
        <div>
          <h2 className="mb-3 text-xl">Schedule a new session</h2>
          <form className="mb-4 flex flex-wrap items-end gap-2" action="/admin/webinars">
            <div><label className="label" htmlFor="pc">Course</label><select id="pc" name="course" defaultValue={selected.id} className="input">{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
            <button className="btn btn-outline btn-sm" type="submit">Select</button>
          </form>
          <CourseTools course={selected} materials={[]} sessions={[]} students={[]} back={back} teachers={teachers} sessionsOnly />
        </div>
      )}
    </div>
  );
}
