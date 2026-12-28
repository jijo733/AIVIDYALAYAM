import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { CourseCard, PageHeader } from "@/components/ui";
import { LeadForm } from "@/components/LeadForm";

export const metadata: Metadata = {
  title: "AI Courses for Beginners",
  description: "AI Basics, AI Tools, AI RAG Pipeline, n8n Automation and Workflow Automation. Study material for ₹199, live webinars at ₹499.",
  alternates: { canonical: "/courses" },
};

export default async function CoursesPage() {
  const courses = await prisma.course.findMany({ where: { status: { in: ["live", "coming_soon"] } }, orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHeader eyebrow="Courses" title="Learn AI step by step" sub="Self-paced study material for ₹199 per course. Join a live webinar for ₹499 per session when you want guided practice." />
      <section className="section">
        <div className="container-x grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => <CourseCard key={c.id} c={c} />)}
        </div>
        <div id="request" className="container-x mt-12 max-w-2xl">
          <LeadForm source="course-request" title="Want a course that is not here?" sub="Tell us what you would like to learn and we will plan it." button="Request this course" withTopic />
        </div>
      </section>
    </>
  );
}
