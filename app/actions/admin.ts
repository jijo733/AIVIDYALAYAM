"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { hashPassword, requireAdmin, requireSuperuser, safeNext, type SessionUser } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import { grantAccess, OrderError, rejectOrder, verifyOrder } from "@/lib/orders";
import { rupeesToPaise, slugify } from "@/lib/format";
import { EMAIL_RE, str, withMsg } from "@/lib/forms";
import { mediaUrl, saveUpload, UploadError } from "@/lib/upload";
import { SETTING_FIELDS } from "@/lib/siteConfig";

const back = (fd: FormData, fallback: string) => safeNext(fd.get("back")) ?? fallback;
const audit = (actorId: string, action: string, entity: string, entityId?: string, meta = "") =>
  prisma.auditLog.create({ data: { actorId, action, entity, entityId, meta } });

/* ------------------------------ Orders ------------------------------ */

export async function verifyOrderAction(fd: FormData) {
  const admin = await requireAdmin();
  const to = back(fd, "/admin/orders");
  try {
    await verifyOrder({ orderId: str(fd, "orderId"), actorId: admin.id });
  } catch (e) {
    if (e instanceof OrderError) redirect(withMsg(to, "err", e.message));
    throw e;
  }
  revalidatePath("/admin", "layout");
  redirect(withMsg(to, "ok", "Payment verified - access granted."));
}

export async function rejectOrderAction(fd: FormData) {
  const admin = await requireAdmin();
  const to = back(fd, "/admin/orders");
  try {
    await rejectOrder({ orderId: str(fd, "orderId"), actorId: admin.id, note: str(fd, "note", 300) });
  } catch (e) {
    if (e instanceof OrderError) redirect(withMsg(to, "err", e.message));
    throw e;
  }
  revalidatePath("/admin", "layout");
  redirect(withMsg(to, "ok", "Order rejected."));
}

/* ------------------------------ Courses ------------------------------ */

export async function saveCourse(fd: FormData) {
  const admin = await requireAdmin();
  const id = str(fd, "id");
  const title = str(fd, "title", 150);
  if (!title) redirect(withMsg(id ? `/admin/courses/${id}` : "/admin/courses/new", "err", "Course title is required."));
  const slug = slugify(str(fd, "slug") || title);
  const clash = await prisma.course.findUnique({ where: { slug } });
  if (clash && clash.id !== id) redirect(withMsg(id ? `/admin/courses/${id}` : "/admin/courses/new", "err", `The web address "${slug}" is already used by another course.`));

  let heroImage: string | undefined;
  try {
    const mid = await saveUpload(fd.get("heroFile"), { isPublic: true, ownerId: admin.id, kind: "image" });
    if (mid) heroImage = mediaUrl(mid);
  } catch (e) {
    if (e instanceof UploadError) redirect(withMsg(id ? `/admin/courses/${id}` : "/admin/courses/new", "err", e.message));
    throw e;
  }

  const data = {
    slug,
    title,
    subtitle: str(fd, "subtitle", 250),
    summary: str(fd, "summary", 400),
    description: str(fd, "description", 5000),
    audience: str(fd, "audience", 400),
    priceMaterial: rupeesToPaise(str(fd, "priceMaterial"), 19900),
    priceWebinar: rupeesToPaise(str(fd, "priceWebinar"), 49900),
    status: ["live", "coming_soon", "draft"].includes(str(fd, "status")) ? str(fd, "status") : "draft",
    sortOrder: Number(str(fd, "sortOrder")) || 0,
    learnText: str(fd, "learnText", 4000),
    outlineText: str(fd, "outlineText", 6000),
    faqText: str(fd, "faqText", 6000),
    seoTitle: str(fd, "seoTitle", 160),
    seoDescription: str(fd, "seoDescription", 320),
    ...(heroImage ? { heroImage } : {}),
  };
  const teacherIds = fd.getAll("teacherIds").map(String);
  const course = id
    ? await prisma.course.update({ where: { id }, data: { ...data, teachers: { set: teacherIds.map((t) => ({ id: t })) } } })
    : await prisma.course.create({ data: { ...data, teachers: { connect: teacherIds.map((t) => ({ id: t })) } } });
  await audit(admin.id, id ? "course.update" : "course.create", "Course", course.id, course.slug);
  revalidatePath("/", "layout");
  redirect(withMsg(`/admin/courses/${course.id}`, "ok", "Course saved."));
}

/* ------------------------------ Users ------------------------------ */

function canManageUser(actor: SessionUser, targetRole: string) {
  return actor.role === "SUPERUSER" || targetRole === "TEACHER" || targetRole === "STUDENT";
}

export async function createUserAction(fd: FormData) {
  const actor = await requireAdmin();
  const to = back(fd, "/admin/users");
  const name = str(fd, "name", 100);
  const email = str(fd, "email", 200).toLowerCase();
  const password = String(fd.get("password") ?? "");
  const role = str(fd, "role");
  if (!ROLES.includes(role as (typeof ROLES)[number])) redirect(withMsg(to, "err", "Choose a role."));
  if (!canManageUser(actor, role)) redirect(withMsg(to, "err", "Only the Superuser can create Admin or Superuser accounts."));
  if (name.length < 2 || !EMAIL_RE.test(email)) redirect(withMsg(to, "err", "Enter a name and a valid email."));
  if (password.length < 8) redirect(withMsg(to, "err", "Password must be at least 8 characters."));
  if (await prisma.user.findUnique({ where: { email } })) redirect(withMsg(to, "err", "That email is already registered."));
  const u = await prisma.user.create({
    data: { name, email, role, phone: str(fd, "phone", 20) || null, passwordHash: await hashPassword(password) },
  });
  await audit(actor.id, "user.create", "User", u.id, `${role} ${email}`);
  redirect(withMsg(to, "ok", `${role.toLowerCase()} account created for ${email}.`));
}

async function loadTarget(actor: SessionUser, fd: FormData, to: string) {
  const target = await prisma.user.findUnique({ where: { id: str(fd, "userId") } });
  if (!target) redirect(withMsg(to, "err", "User not found."));
  if (!canManageUser(actor, target.role)) redirect(withMsg(to, "err", "Only the Superuser can change Admin or Superuser accounts."));
  return target;
}

export async function toggleUserActive(fd: FormData) {
  const actor = await requireAdmin();
  const to = back(fd, "/admin/users");
  const target = await loadTarget(actor, fd, to);
  if (target.id === actor.id) redirect(withMsg(to, "err", "You cannot deactivate your own account."));
  await prisma.user.update({ where: { id: target.id }, data: { active: !target.active } });
  await audit(actor.id, target.active ? "user.deactivate" : "user.activate", "User", target.id, target.email);
  redirect(withMsg(to, "ok", target.active ? "Account deactivated." : "Account activated."));
}

export async function resetUserPassword(fd: FormData) {
  const actor = await requireAdmin();
  const to = back(fd, "/admin/users");
  const target = await loadTarget(actor, fd, to);
  const password = String(fd.get("password") ?? "");
  if (password.length < 8) redirect(withMsg(to, "err", "Password must be at least 8 characters."));
  await prisma.user.update({ where: { id: target.id }, data: { passwordHash: await hashPassword(password) } });
  await audit(actor.id, "user.password_reset", "User", target.id, target.email);
  redirect(withMsg(to, "ok", `Password reset for ${target.email}.`));
}

export async function changeUserRole(fd: FormData) {
  const actor = await requireSuperuser();
  const to = back(fd, "/admin/users");
  const target = await prisma.user.findUnique({ where: { id: str(fd, "userId") } });
  const role = str(fd, "role");
  if (!target || !ROLES.includes(role as (typeof ROLES)[number])) redirect(withMsg(to, "err", "Invalid request."));
  if (target.id === actor.id) redirect(withMsg(to, "err", "You cannot change your own role."));
  await prisma.user.update({ where: { id: target.id }, data: { role } });
  await audit(actor.id, "user.role", "User", target.id, `${target.email} -> ${role}`);
  redirect(withMsg(to, "ok", "Role updated."));
}

export async function grantAccessAction(fd: FormData) {
  const actor = await requireAdmin();
  const to = back(fd, "/admin/users");
  const courseId = str(fd, "courseId");
  const user = await prisma.user.findUnique({ where: { id: str(fd, "userId") } });
  if (!user || !courseId) redirect(withMsg(to, "err", "Choose a course."));
  await grantAccess({ userId: user.id, courseId, actorId: actor.id });
  redirect(withMsg(to, "ok", `Course access granted to ${user.email}.`));
}

/* ------------------------------ Site settings ------------------------------ */

export async function saveSettings(fd: FormData) {
  const actor = await requireAdmin();
  const to = "/admin/settings";
  try {
    for (const f of SETTING_FIELDS) {
      if (fd.get(`reset:${f.key}`) === "on") {
        await prisma.siteSetting.deleteMany({ where: { key: f.key } });
        continue;
      }
      let value: string | null = null;
      if (f.type === "image") {
        const id = await saveUpload(fd.get(`file:${f.key}`), { isPublic: true, ownerId: actor.id, kind: "image" });
        if (id) value = mediaUrl(id);
      } else if (f.type === "toggle") {
        value = fd.get(f.key) === "true" ? "true" : "false";
      } else if (f.type === "color") {
        const c = str(fd, f.key, 7);
        if (/^#[0-9a-fA-F]{6}$/.test(c)) value = c;
      } else if (fd.has(f.key)) {
        value = str(fd, f.key, f.type === "textarea" ? 2000 : 300);
      }
      if (value !== null) {
        await prisma.siteSetting.upsert({ where: { key: f.key }, create: { key: f.key, value }, update: { value } });
      }
    }
  } catch (e) {
    if (e instanceof UploadError) redirect(withMsg(to, "err", e.message));
    throw e;
  }
  await audit(actor.id, "settings.update", "SiteSetting");
  revalidatePath("/", "layout");
  redirect(withMsg(to, "ok", "Saved. Your changes are live."));
}
