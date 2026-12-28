import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { canManageCourse, getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Opens a lesson (file or link). Only enrolled students, the course's teachers and admins - or free preview lessons. */
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const material = await prisma.material.findUnique({ where: { id: params.id } });
  if (!material) return new NextResponse("Not found", { status: 404 });

  const user = await getCurrentUser();
  let allowed = material.isPreview;
  if (!allowed && user) {
    if (await canManageCourse(user, material.courseId)) allowed = true;
    else {
      const e = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: material.courseId } } });
      allowed = !!e && e.status === "active";
    }
  }
  if (!allowed) {
    return NextResponse.redirect(new URL(user ? "/dashboard" : `/login?next=${encodeURIComponent(`/api/materials/${params.id}`)}`, req.url));
  }

  if (material.mediaId) {
    const media = await prisma.media.findUnique({ where: { id: material.mediaId } });
    if (!media) return new NextResponse("File missing", { status: 404 });
    return new NextResponse(new Uint8Array(media.data), {
      headers: {
        "Content-Type": media.mime,
        "Content-Disposition": `inline; filename="${media.filename.replace(/[^\w.\- ]/g, "_")}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  return NextResponse.redirect(material.url || "/dashboard");
}
