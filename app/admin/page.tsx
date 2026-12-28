import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/format";

export default async function AdminHome() {
  const [pending, students, teachers, courses, leads, revenue, upcoming] = await Promise.all([
    prisma.order.count({ where: { status: "payment_submitted" } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.user.count({ where: { role: "TEACHER" } }),
    prisma.course.count(),
    prisma.lead.count(),
    prisma.order.aggregate({ where: { status: "verified" }, _sum: { amount: true } }),
    prisma.webinarSession.count({ where: { status: "scheduled", startsAt: { gt: new Date() } } }),
  ]);
  const cards = [
    { label: "Payments to verify", value: pending, href: "/admin/orders?status=payment_submitted", hot: pending > 0 },
    { label: "Verified revenue", value: formatINR(revenue._sum.amount ?? 0), href: "/admin/orders?status=verified" },
    { label: "Students", value: students, href: "/admin/users?role=STUDENT" },
    { label: "Teachers", value: teachers, href: "/admin/users?role=TEACHER" },
    { label: "Courses", value: courses, href: "/admin/courses" },
    { label: "Upcoming webinars", value: upcoming, href: "/admin/webinars" },
    { label: "Leads", value: leads, href: "/admin/leads" },
  ];
  return (
    <div>
      <h1 className="text-2xl sm:text-3xl">Overview</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`card card-hover ${c.hot ? "!border-accent bg-accent/10" : ""}`}>
            <p className="text-sm text-ink/60">{c.label}</p>
            <p className="mt-1 text-2xl font-extrabold text-primary sm:text-3xl">{c.value}</p>
          </Link>
        ))}
      </div>
      <div className="card mt-8">
        <h2 className="text-xl">Quick guide</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink/80">
          <li><strong>Payments:</strong> check your GPay / bank app, then press Verify to unlock the course for the student.</li>
          <li><strong>Courses:</strong> add or edit courses, prices, outlines and assign teachers.</li>
          <li><strong>People:</strong> create teachers, admins and students, reset passwords, give free access.</li>
          <li><strong>Site settings:</strong> change the logo, banners, texts, colours, phone/UPI and tracking IDs - no coding.</li>
        </ul>
      </div>
    </div>
  );
}
