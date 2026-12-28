import { prisma } from "./db";

/** Everything CourseTools needs for one course. */
export async function loadCourseTools(courseId: string) {
  const [materials, sessions, enrollments] = await Promise.all([
    prisma.material.findMany({ where: { courseId }, orderBy: { sortOrder: "asc" } }),
    prisma.webinarSession.findMany({ where: { courseId }, orderBy: { startsAt: "desc" }, include: { _count: { select: { bookings: true } } } }),
    prisma.enrollment.findMany({ where: { courseId, status: "active" }, include: { user: true }, orderBy: { grantedAt: "desc" } }),
  ]);
  const students = enrollments.map((e) => ({ id: e.user.id, name: e.user.name, email: e.user.email, phone: e.user.phone, grantedAt: e.grantedAt }));
  return { materials, sessions, students };
}
