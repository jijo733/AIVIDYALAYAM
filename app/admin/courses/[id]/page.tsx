import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { loadCourseTools } from "@/lib/courseTools";
import { CourseForm } from "@/components/CourseForm";
import { CourseTools } from "@/components/CourseTools";
import { Flash } from "@/components/ui";

export default async function EditCourse({ params, searchParams }: { params: { id: string }; searchParams: { err?: string; ok?: string } }) {
  const course = await prisma.course.findUnique({ where: { id: params.id }, include: { teachers: { select: { id: true } } } });
  if (!course) notFound();
  const [teachers, tools] = await Promise.all([
    prisma.user.findMany({ where: { role: "TEACHER", active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
    loadCourseTools(course.id),
  ]);
  return (
    <div className="space-y-10">
      <div>
        <p className="mb-2 text-sm"><Link href="/admin/courses" className="font-semibold text-primary">&larr; Courses</Link>{course.status !== "draft" && <> · <Link href={`/courses/${course.slug}`} className="font-semibold text-primary">View live page</Link></>}</p>
        <h1 className="mb-4 text-2xl sm:text-3xl">{course.title}</h1>
        <Flash searchParams={searchParams} />
        <CourseForm course={course} teachers={teachers} assigned={course.teachers.map((t) => t.id)} />
      </div>
      <CourseTools course={course} back={`/admin/courses/${course.id}`} teachers={teachers} {...tools} />
    </div>
  );
}
