"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { checkPassword, createSession, destroySession, getCurrentUser, hashPassword, safeNext } from "@/lib/auth";
import { homeFor } from "@/lib/constants";
import { EMAIL_RE, str, type FormState } from "@/lib/forms";
import { rateLimit } from "@/lib/rateLimit";

const ip = () => headers().get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email", 200).toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!EMAIL_RE.test(email) || !password) return { error: "Please enter your email and password." };
  if (!rateLimit(`login:${email}`, 8, 10 * 60_000) || !rateLimit(`login-ip:${ip()}`, 40, 10 * 60_000)) {
    return { error: "Too many attempts. Please wait a few minutes and try again." };
  }
  const user = await prisma.user.findUnique({ where: { email } });
  const ok = user && user.active && (await checkPassword(password, user.passwordHash));
  if (!user || !ok) return { error: "Email or password is not correct." };
  await createSession(user.id);
  redirect(safeNext(fd.get("next")) ?? homeFor(user.role));
}

export async function registerAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const name = str(fd, "name", 100);
  const email = str(fd, "email", 200).toLowerCase();
  const phone = str(fd, "phone", 20).replace(/[^\d+]/g, "");
  const password = String(fd.get("password") ?? "");
  if (name.length < 2) return { error: "Please enter your name." };
  if (!EMAIL_RE.test(email)) return { error: "Please enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (!rateLimit(`register:${ip()}`, 10, 60 * 60_000)) return { error: "Too many sign-ups from this network. Please try later." };
  if (await prisma.user.findUnique({ where: { email } })) {
    return { error: "An account with this email already exists. Please log in." };
  }
  const user = await prisma.user.create({
    data: { name, email, phone: phone || null, passwordHash: await hashPassword(password), role: "STUDENT" },
  });
  await createSession(user.id);
  redirect(safeNext(fd.get("next")) ?? "/dashboard");
}

export async function logoutAction() {
  destroySession();
  redirect("/");
}

export async function updateProfileAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  const name = str(fd, "name", 100);
  if (name.length < 2) return { error: "Please enter your name." };
  const phone = str(fd, "phone", 20).replace(/[^\d+]/g, "");
  await prisma.user.update({ where: { id: user.id }, data: { name, phone: phone || null } });
  revalidatePath("/", "layout");
  return { ok: "Profile saved." };
}

export async function changePasswordAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (!(await checkPassword(current, user.passwordHash))) return { error: "Your current password is not correct." };
  if (next.length < 8) return { error: "New password must be at least 8 characters." };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  return { ok: "Password changed." };
}
