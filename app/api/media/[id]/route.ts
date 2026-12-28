import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/constants";

export const dynamic = "force-dynamic";

/** Public site images are served to everyone; private files (payment screenshots) only to their owner or an admin. */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const media = await prisma.media.findUnique({ where: { id: params.id } });
  if (!media) return new NextResponse("Not found", { status: 404 });

  if (!media.isPublic) {
    const user = await getCurrentUser();
    if (!user || (!isAdminRole(user.role) && user.id !== media.ownerId)) {
      return new NextResponse("Forbidden", { status: 403 });
    }
  }
  return new NextResponse(new Uint8Array(media.data), {
    headers: {
      "Content-Type": media.mime,
      "Content-Disposition": `inline; filename="${media.filename.replace(/[^\w.\- ]/g, "_")}"`,
      "Cache-Control": media.isPublic ? "public, max-age=3600" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      ...(media.mime === "image/svg+xml" ? { "Content-Security-Policy": "script-src 'none'" } : {}),
    },
  });
}
