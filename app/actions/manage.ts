"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { canManageCourse, requireStaff, safeNext } from "@/lib/auth";
import { isAdminRole } from "@/lib/constants";
import { fromLocalInputIST, rupeesToPaise } from "@/lib/format";
import { str, withMsg } from "@/lib/forms";
import { saveUpload, UploadError } from "@/lib/upload";

async function guard(fd: FormData, courseIdOverride?: string) {
  const user = await requireStaff();
  const courseId = courseIdOverride ?? str(fd, "courseId");
  const back = safeNext(fd.get("back")) ?? "/teacher";
  if (!courseId || !(await canManageCourse(user, courseId))) redirect(withMsg(back, "err", "You do not have permission for this course."));
  return { user, courseId, back };
}

const done = (back: string, msg: string): never => {
  revalidatePath("/", "layout");
  redirect(withMsg(back, "ok", msg));
};

export async function addMaterial(fd: FormData) {
  const { user, courseId, back } = await guard(fd);
  const title = str(fd, "title", 150);
  const type = str(fd, "type", 20) || "link";
  const url = str(fd, "url", 500);
  if (!title) redirect(withMsg(back, "err", "Please enter a title."));
  if (url && !/^https?:\/\//i.test(url)) redirect(withMsg(back, "err", "The link must start with https://"));

  let mediaId: string | null = null;
  try {
    mediaId = await saveUpload(fd.get("file"), { isPublic: false, ownerId: user.id, kind: "file" });
  } catch (e) {
    if (e instanceof UploadError) redirect(withMsg(back, "err", e.message));
    throw e;
  }
  if (!mediaId && !url) redirect(withMsg(back, "err", "Add a link or upload a file."));

  const count = await prisma.material.count({ where: { courseId } });
  await prisma.material.create({
    data: { courseId, title, type, url: mediaId ? null : url, mediaId, sortOrder: count + 1, isPreview: fd.get("isPreview") === "on" },
  });
  done(back, "Material added.");
}

export async function deleteMaterial(fd: FormData) {
  const m = await prisma.material.findUnique({ where: { id: str(fd, "materialId") } });
  if (!m) redirect("/teacher");
  const { back } = await guard(fd, m.courseId);
  await prisma.material.delete({ where: { id: m.id } });
  if (m.mediaId) await prisma.media.deleteMany({ where: { id: m.mediaId } });
  done(back, "Material removed.");
}

export async function createSession(fd: FormData) {
  const { user, courseId, back } = await guard(fd);
  const title = str(fd, "title", 150);
  const startsAt = fromLocalInputIST(str(fd, "startsAt"));
  if (!title || !startsAt) redirect(withMsg(back, "err", "Please enter a title and a valid date/time."));
  if (startsAt < new Date()) redirect(withMsg(back, "err", "The session must be in the future."));
  const priceRaw = str(fd, "price");
  const teacherId = isAdminRole(user.role) ? str(fd, "teacherId") || null : user.id;
  await prisma.webinarSession.create({
    data: {
      courseId,
      teacherId,
      title,
      startsAt,
      durationMin: Math.min(480, Math.max(15, Number(str(fd, "durationMin")) || 60)),
      meetingUrl: str(fd, "meetingUrl", 500),
      capacity: Math.max(0, Number(str(fd, "capacity")) || 0),
      price: priceRaw ? rupeesToPaise(priceRaw) : null,
    },
  });
  done(back, "Webinar session scheduled.");
}

export async function cancelSession(fd: FormData) {
  const s = await prisma.webinarSession.findUnique({ where: { id: str(fd, "sessionId") } });
  if (!s) redirect("/teacher");
  const { back } = await guard(fd, s.courseId);
  await prisma.webinarSession.update({ where: { id: s.id }, data: { status: "cancelled" } });
  done(back, "Session cancelled.");
}
