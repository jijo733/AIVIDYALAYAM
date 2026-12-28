import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/constants";
import { toCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

/** CSV export for admins: /api/admin/export?type=students|orders|leads */
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) return new NextResponse("Forbidden", { status: 403 });
  const type = new URL(req.url).searchParams.get("type");
  let csv = "";
  if (type === "students") {
    const rows = await prisma.user.findMany({ orderBy: { createdAt: "desc" }, include: { enrollments: { include: { course: true } } } });
    csv = toCsv(
      ["Name", "Email", "Phone", "Role", "Active", "Courses", "Joined"],
      rows.map((u) => [u.name, u.email, u.phone, u.role, u.active, u.enrollments.map((e) => e.course.title).join("; "), u.createdAt]),
    );
  } else if (type === "orders") {
    const rows = await prisma.order.findMany({ orderBy: { createdAt: "desc" }, include: { user: true, course: true } });
    csv = toCsv(
      ["Ref", "Date", "Student", "Email", "Phone", "Course", "Type", "Amount INR", "UTR", "Status", "UTM source", "UTM campaign", "gclid", "fbclid"],
      rows.map((o) => [o.ref, o.createdAt, o.user.name, o.user.email, o.user.phone, o.course.title, o.productType, o.amount / 100, o.utr, o.status, o.utmSource, o.utmCampaign, o.gclid, o.fbclid]),
    );
  } else if (type === "leads") {
    const rows = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
    csv = toCsv(
      ["Date", "Name", "Email", "WhatsApp", "Source", "Interest", "Consent", "UTM source", "UTM campaign"],
      rows.map((l) => [l.createdAt, l.name, l.email, l.whatsapp, l.source, l.courseInterest, l.consent, l.utmSource, l.utmCampaign]),
    );
  } else return new NextResponse("Unknown export type", { status: 400 });

  return new NextResponse(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${type}.csv"`, "Cache-Control": "no-store" },
  });
}
