import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { COURSE_STATUS_LABEL } from "@/lib/constants";
import { formatINR } from "@/lib/format";
import { Flash } from "@/components/ui";

export default async function AdminCourses({ searchParams }: { searchParams: { err?: string; ok?: string } }) {
  const courses = await prisma.course.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { enrollments: true, materials: true } }, teachers: { select: { name: true } } } });
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl">Courses</h1>
        <Link href="/admin/courses/new" className="btn btn-primary btn-sm"><Plus size={16} /> New course</Link>
      </div>
      <div className="mt-4"><Flash searchParams={searchParams} /></div>
      <div className="table-wrap mt-2">
        <table className="table">
          <thead><tr><th>Course</th><th>Status</th><th>Prices</th><th>Students</th><th>Teachers</th><th /></tr></thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.id}>
                <td><span className="font-semibold">{c.title}</span><br /><span className="text-xs text-ink/60">/courses/{c.slug} · {c._count.materials} materials</span></td>
                <td><span className={`chip ${c.status === "live" ? "chip-green" : c.status === "coming_soon" ? "chip-amber" : "chip-grey"}`}>{COURSE_STATUS_LABEL[c.status]}</span></td>
                <td>{formatINR(c.priceMaterial)} / {formatINR(c.priceWebinar)}</td>
                <td>{c._count.enrollments}</td>
                <td className="text-xs">{c.teachers.map((t) => t.name).join(", ") || "-"}</td>
                <td><Link href={`/admin/courses/${c.id}`} className="font-semibold text-primary">Edit / manage</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
