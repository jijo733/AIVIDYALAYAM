import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { isAdminRole } from "@/lib/constants";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Teacher area", robots: { index: false } };

export default async function TeacherHome() {
  const user = await requireStaff();
  const courses = await prisma.course.findMany({
    where: isAdminRole(user.role) ? {} : { teachers: { some: { id: user.id } } },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { enrollments: true, materials: true } } },
  });
  return (
    <>
      <PageHeader eyebrow="Teacher" title={`Welcome, ${user.name.split(" ")[0]}`} sub="Manage the materials, live sessions and students of the courses assigned to you." />
      <section className="section">
        <div className="container-x">
          {courses.length === 0 ? (
            <div className="card max-w-xl text-center"><p className="text-ink/70">No courses are assigned to you yet. Please ask the admin to assign you to a course.</p></div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => (
                <Link key={c.id} href={`/teacher/courses/${c.id}`} className="card card-hover">
                  <BookOpen className="text-primary" />
                  <h3 className="mt-2">{c.title}</h3>
                  <p className="mt-1 text-sm text-ink/70">{c._count.materials} materials · {c._count.enrollments} students</p>
                  <span className="btn btn-outline btn-sm mt-3">Manage</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
