"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { createOrder, OrderError, submitPayment, type Utm } from "@/lib/orders";
import { getPaymentProvider } from "@/lib/payments";
import { saveUpload, UploadError } from "@/lib/upload";
import { EMAIL_RE, str, withMsg, type FormState } from "@/lib/forms";
import { rateLimit } from "@/lib/rateLimit";

function readUtm(): Utm {
  const raw = cookies().get("aiv_utm")?.value;
  if (!raw) return {};
  const p = new URLSearchParams(raw);
  return {
    utmSource: p.get("utm_source"),
    utmMedium: p.get("utm_medium"),
    utmCampaign: p.get("utm_campaign"),
    gclid: p.get("gclid"),
    fbclid: p.get("fbclid"),
  };
}

/** "Enrol" / "Book session" button: creates the order and sends the student to the pay page. */
export async function startOrder(fd: FormData) {
  const returnTo = safeNext(fd.get("returnTo")) ?? "/courses";
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);

  const productType = str(fd, "productType") === "webinar" ? "webinar" : "material";
  let ref = "";
  try {
    const order = await createOrder({
      userId: user.id,
      courseId: str(fd, "courseId"),
      productType,
      sessionId: str(fd, "sessionId") || null,
      provider: getPaymentProvider().id,
      utm: readUtm(),
    });
    ref = order.ref;
  } catch (e) {
    if (e instanceof OrderError) redirect(withMsg(returnTo, "err", e.message));
    throw e;
  }
  redirect(`/pay/${ref}`);
}

/** Student submits the UPI transaction number (+ optional screenshot) after paying. */
export async function submitPaymentAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please log in again." };
  if (!rateLimit(`pay:${user.id}`, 10, 60 * 60_000)) return { error: "Too many attempts. Please try again later." };
  try {
    const screenshotId = await saveUpload(fd.get("screenshot"), { isPublic: false, ownerId: user.id, kind: "file" });
    await submitPayment({ orderId: str(fd, "orderId"), userId: user.id, utr: str(fd, "utr", 60), screenshotId });
  } catch (e) {
    if (e instanceof OrderError || e instanceof UploadError) return { error: e.message };
    throw e;
  }
  revalidatePath(`/pay/${str(fd, "ref")}`);
  return { ok: "Thank you! We will verify your payment shortly and open your access." };
}

/** Mark a lesson as done / not done. */
export async function toggleProgress(fd: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const materialId = str(fd, "materialId");
  const material = await prisma.material.findUnique({ where: { id: materialId } });
  if (!material) return;
  const enrolled = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: user.id, courseId: material.courseId } },
  });
  if (!enrolled || enrolled.status !== "active") return;
  const existing = await prisma.progress.findUnique({ where: { userId_materialId: { userId: user.id, materialId } } });
  if (existing) await prisma.progress.delete({ where: { id: existing.id } });
  else await prisma.progress.create({ data: { userId: user.id, materialId } });
  revalidatePath("/dashboard", "layout");
}

/** Public lead / waitlist form. */
export async function submitLead(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, "website")) return { ok: "Thank you!" }; // honeypot: bots fill this hidden field
  const name = str(fd, "name", 100);
  const email = str(fd, "email", 200).toLowerCase();
  const whatsapp = str(fd, "whatsapp", 20).replace(/[^\d+]/g, "");
  if (name.length < 2) return { error: "Please enter your name." };
  if (!EMAIL_RE.test(email)) return { error: "Please enter a valid email address." };
  const key = headers().get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`lead:${key}`, 6, 60 * 60_000)) return { error: "Too many requests. Please try again later." };
  const utm = readUtm();
  await prisma.lead.create({
    data: {
      name,
      email,
      whatsapp,
      source: str(fd, "source", 100),
      courseInterest: str(fd, "courseInterest", 200),
      consent: fd.get("consent") === "on",
      utmSource: utm.utmSource,
      utmMedium: utm.utmMedium,
      utmCampaign: utm.utmCampaign,
    },
  });
  return { ok: "Thank you! We will be in touch on WhatsApp / email soon." };
}
