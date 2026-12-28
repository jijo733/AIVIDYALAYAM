import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import { homeFor, isAdminRole, isStaffRole } from "./constants";

const COOKIE = "aiv_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secretKey() {
  const s = process.env.AUTH_SECRET;
  if (!s && process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET is not set. Add it to your hosting environment variables.");
  }
  return new TextEncoder().encode(s || "dev-only-secret-change-me-dev-only-secret");
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 10);
export const checkPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export async function createSession(userId: string) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export function destroySession() {
  cookies().delete(COOKIE);
}

/** The logged-in user (fresh from the DB, so role changes / deactivation apply immediately). */
export const getCurrentUser = cache(async () => {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    const user = await prisma.user.findUnique({ where: { id: String(payload.uid) } });
    return user && user.active ? user : null;
  } catch {
    return null;
  }
});

export type SessionUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** Redirects to /login if nobody is logged in. */
export async function requireUser(nextPath = "/dashboard"): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser("/admin");
  if (!isAdminRole(user.role)) redirect(homeFor(user.role));
  return user;
}

export async function requireStaff(): Promise<SessionUser> {
  const user = await requireUser("/teacher");
  if (!isStaffRole(user.role)) redirect(homeFor(user.role));
  return user;
}

export async function requireSuperuser(): Promise<SessionUser> {
  const user = await requireUser("/admin");
  if (user.role !== "SUPERUSER") redirect(homeFor(user.role));
  return user;
}

/** Only allow same-site relative redirects after login. */
export const safeNext = (n: unknown): string | null =>
  typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : null;

/** Can this user manage (materials / webinars / students) of the given course? */
export async function canManageCourse(user: { id: string; role: string }, courseId: string) {
  if (isAdminRole(user.role)) return true;
  if (user.role !== "TEACHER") return false;
  const c = await prisma.course.findFirst({
    where: { id: courseId, teachers: { some: { id: user.id } } },
    select: { id: true },
  });
  return !!c;
}
