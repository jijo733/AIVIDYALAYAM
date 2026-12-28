import { randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { ORDER_STATUS } from "./constants";

export class OrderError extends Error {}

export interface Utm {
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  gclid?: string | null;
  fbclid?: string | null;
}

export function newOrderRef(): string {
  const yr = String(new Date().getFullYear()).slice(2);
  return `AIV-${yr}-${randomBytes(4).toString("hex").slice(0, 6).toUpperCase()}`;
}

export const normaliseUtr = (v: string) => v.replace(/\s+/g, "").toUpperCase();
export const isValidUtr = (v: string) => /^[A-Z0-9]{8,30}$/.test(v);

/** Create (or reuse an unpaid) order for a course study material or a webinar session. */
export async function createOrder(input: {
  userId: string;
  courseId: string;
  productType: "material" | "webinar";
  sessionId?: string | null;
  provider?: string;
  utm?: Utm;
}) {
  const course = await prisma.course.findUnique({ where: { id: input.courseId } });
  if (!course || course.status !== "live") throw new OrderError("This course is not open for enrolment yet.");

  let amount = course.priceMaterial;
  const sessionId = input.productType === "webinar" ? input.sessionId ?? null : null;

  if (input.productType === "material") {
    const enrolled = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: input.userId, courseId: course.id } },
    });
    if (enrolled?.status === "active") throw new OrderError("You already have access to this course.");
  } else {
    const enrolled = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: input.userId, courseId: course.id } },
    });
    if (!enrolled || enrolled.status !== "active") {
      throw new OrderError("Please get the study material for this course first. Live webinars are open to learners who have the material.");
    }
    if (!sessionId) throw new OrderError("Please choose a webinar session.");
    const session = await prisma.webinarSession.findUnique({ where: { id: sessionId } });
    if (!session || session.courseId !== course.id || session.status !== "scheduled" || session.startsAt < new Date()) {
      throw new OrderError("This webinar session is not available.");
    }
    const already = await prisma.webinarBooking.findUnique({
      where: { userId_sessionId: { userId: input.userId, sessionId } },
    });
    if (already) throw new OrderError("You are already booked for this session.");
    if (session.capacity > 0) {
      const taken = await prisma.webinarBooking.count({ where: { sessionId } });
      if (taken >= session.capacity) throw new OrderError("This session is full.");
    }
    amount = session.price ?? course.priceWebinar;
  }

  const existing = await prisma.order.findFirst({
    where: {
      userId: input.userId,
      courseId: course.id,
      productType: input.productType,
      sessionId,
      status: { in: [ORDER_STATUS.PENDING, ORDER_STATUS.SUBMITTED] },
    },
  });
  if (existing) return existing;

  for (let i = 0; i < 5; i++) {
    try {
      return await prisma.order.create({
        data: {
          ref: newOrderRef(),
          userId: input.userId,
          courseId: course.id,
          productType: input.productType,
          sessionId,
          amount,
          provider: input.provider ?? "manual_upi",
          ...input.utm,
        },
      });
    } catch (e) {
      if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
    }
  }
  throw new OrderError("Could not create the order. Please try again.");
}

/** Student reports that they paid: store the UPI transaction (UTR) id and optional screenshot. */
export async function submitPayment(input: {
  orderId: string;
  userId: string;
  utr: string;
  screenshotId?: string | null;
}) {
  const utr = normaliseUtr(input.utr);
  if (!isValidUtr(utr)) throw new OrderError("Please enter the UPI transaction / UTR number (8-30 letters or digits).");

  const order = await prisma.order.findUnique({ where: { id: input.orderId } });
  if (!order || order.userId !== input.userId) throw new OrderError("Order not found.");
  if (order.status !== ORDER_STATUS.PENDING) throw new OrderError("This order has already been submitted.");

  const clash = await prisma.order.findUnique({ where: { utr } });
  if (clash && clash.id !== order.id) {
    throw new OrderError("This transaction number was already used on another order. Please check it or call us.");
  }
  try {
    return await prisma.order.update({
      where: { id: order.id },
      data: { utr, screenshotId: input.screenshotId ?? null, status: ORDER_STATUS.SUBMITTED },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new OrderError("This transaction number was already used on another order.");
    }
    throw e;
  }
}

/** Admin confirms the money arrived -> grants course access (or webinar seat). Safe to call twice. */
export async function verifyOrder(input: { orderId: string; actorId: string }) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: input.orderId }, include: { session: true } });
    if (!order) throw new OrderError("Order not found.");
    if (order.status === ORDER_STATUS.VERIFIED) return order;
    if (order.status === ORDER_STATUS.REJECTED) throw new OrderError("This order was rejected.");

    if (order.productType === "material") {
      await tx.enrollment.upsert({
        where: { userId_courseId: { userId: order.userId, courseId: order.courseId } },
        create: { userId: order.userId, courseId: order.courseId, orderId: order.id },
        update: { status: "active", orderId: order.id },
      });
    } else {
      const enrolled = await tx.enrollment.findUnique({
        where: { userId_courseId: { userId: order.userId, courseId: order.courseId } },
      });
      if (!enrolled || enrolled.status !== "active") {
        throw new OrderError("The student does not have the study material for this course yet.");
      }
      if (!order.sessionId) throw new OrderError("This webinar order has no session.");
      const cap = order.session?.capacity ?? 0;
      if (cap > 0) {
        const taken = await tx.webinarBooking.count({ where: { sessionId: order.sessionId } });
        if (taken >= cap) throw new OrderError("The session is full.");
      }
      await tx.webinarBooking.upsert({
        where: { userId_sessionId: { userId: order.userId, sessionId: order.sessionId } },
        create: { userId: order.userId, sessionId: order.sessionId, orderId: order.id },
        update: { orderId: order.id, status: "confirmed" },
      });
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: { status: ORDER_STATUS.VERIFIED, verifiedById: input.actorId, verifiedAt: new Date() },
    });
    await tx.auditLog.create({
      data: { actorId: input.actorId, action: "order.verify", entity: "Order", entityId: order.id, meta: order.ref },
    });
    return updated;
  });
}

export async function rejectOrder(input: { orderId: string; actorId: string; note?: string }) {
  const order = await prisma.order.findUnique({ where: { id: input.orderId } });
  if (!order) throw new OrderError("Order not found.");
  if (order.status === ORDER_STATUS.VERIFIED) throw new OrderError("A verified order cannot be rejected.");
  const updated = await prisma.order.update({
    where: { id: order.id },
    data: { status: ORDER_STATUS.REJECTED, note: input.note ?? "", verifiedById: input.actorId, verifiedAt: new Date() },
  });
  await prisma.auditLog.create({
    data: { actorId: input.actorId, action: "order.reject", entity: "Order", entityId: order.id, meta: order.ref },
  });
  return updated;
}

/** Give a student access without payment (scholarship / complimentary). */
export async function grantAccess(input: { userId: string; courseId: string; actorId: string }) {
  const e = await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: input.userId, courseId: input.courseId } },
    create: { userId: input.userId, courseId: input.courseId },
    update: { status: "active" },
  });
  await prisma.auditLog.create({
    data: { actorId: input.actorId, action: "enrollment.grant", entity: "Enrollment", entityId: e.id, meta: input.courseId },
  });
  return e;
}
