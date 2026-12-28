import Link from "next/link";
import { prisma } from "@/lib/db";
import { CourseForm } from "@/components/CourseForm";
import { Flash } from "@/components/ui";

export default async function NewCourse({ searchParams }: { searchParams: { err?: string; ok?: string } }) {
  const teachers = await prisma.user.findMany({ where: { role: "TEACHER", active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } });
  return (
    <div>
      <p className="mb-2 text-sm"><Link href="/admin/courses" className="font-semibold text-primary">&larr; Courses</Link></p>
      <h1 className="mb-4 text-2xl sm:text-3xl">New course</h1>
      <p className="mb-4 text-sm text-ink/70">A new page is created automatically at /courses/your-slug - no coding needed.</p>
      <Flash searchParams={searchParams} />
      <CourseForm teachers={teachers} assigned={[]} />
    </div>
  );
}
