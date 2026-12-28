import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { canManageCourse, requireStaff } from "@/lib/auth";
import { loadCourseTools } from "@/lib/courseTools";
import { CourseTools } from "@/components/CourseTools";
import { Flash, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Manage course", robots: { index: false } };

export default async function TeacherCourse({ params, searchParams }: { params: { id: string }; searchParams: { err?: string; ok?: string } }) {
  const user = await requireStaff();
  const course = await prisma.course.findUnique({ where: { id: params.id } });
  if (!course) notFound();
  if (!(await canManageCourse(user, course.id))) redirect("/teacher");
  const tools = await loadCourseTools(course.id);
  return (
    <>
      <PageHeader eyebrow="Manage course" title={course.title} sub="Add lessons, schedule live sessions and see your students." />
      <section className="section">
        <div className="container-x">
          <p className="mb-4 text-sm"><Link href="/teacher" className="font-semibold text-primary">&larr; All my courses</Link></p>
          <Flash searchParams={searchParams} />
          <CourseTools course={course} back={`/teacher/courses/${course.id}`} {...tools} />
        </div>
      </section>
    </>
  );
}
