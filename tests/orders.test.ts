import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../lib/db";
import { createOrder, grantAccess, OrderError, rejectOrder, submitPayment, verifyOrder } from "../lib/orders";

let studentId = "";
let otherId = "";
let adminId = "";
let courseId = "";
let sessionId = "";

beforeAll(async () => {
  const mk = (email: string, role: string) =>
    prisma.user.create({ data: { name: email, email, passwordHash: "x", role } });
  studentId = (await mk("s@test.in", "STUDENT")).id;
  otherId = (await mk("o@test.in", "STUDENT")).id;
  adminId = (await mk("a@test.in", "ADMIN")).id;
  courseId = (await prisma.course.create({ data: { slug: "t", title: "T", status: "live" } })).id;
  sessionId = (
    await prisma.webinarSession.create({
      data: { courseId, title: "Live", startsAt: new Date(Date.now() + 86400000), capacity: 1 },
    })
  ).id;
});

afterAll(() => prisma.$disconnect());

describe("manual UPI order flow", () => {
  it("creates a Rs 199 material order and reuses it while unpaid", async () => {
    const a = await createOrder({ userId: studentId, courseId, productType: "material" });
    const b = await createOrder({ userId: studentId, courseId, productType: "material" });
    expect(a.amount).toBe(19900);
    expect(b.id).toBe(a.id);
    expect(a.ref).toMatch(/^AIV-\d{2}-[A-Z0-9]{6}$/);
  });

  it("blocks the Rs 499 webinar until the material is verified (Tier 1 -> Tier 2 gating)", async () => {
    await expect(createOrder({ userId: studentId, courseId, productType: "webinar", sessionId })).rejects.toBeInstanceOf(OrderError);
  });

  it("rejects an invalid UTR and a duplicate UTR", async () => {
    const order = await prisma.order.findFirstOrThrow({ where: { userId: studentId } });
    await expect(submitPayment({ orderId: order.id, userId: studentId, utr: "12" })).rejects.toBeInstanceOf(OrderError);
    await submitPayment({ orderId: order.id, userId: studentId, utr: "ab 1234 5678 90" });
    const o = await createOrder({ userId: otherId, courseId, productType: "material" });
    await expect(submitPayment({ orderId: o.id, userId: otherId, utr: "AB1234567890" })).rejects.toThrow(/already used/);
  });

  it("verifying grants access once, even if called twice", async () => {
    const order = await prisma.order.findFirstOrThrow({ where: { userId: studentId } });
    await verifyOrder({ orderId: order.id, actorId: adminId });
    await verifyOrder({ orderId: order.id, actorId: adminId });
    expect(await prisma.enrollment.count({ where: { userId: studentId, courseId } })).toBe(1);
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe("verified");
    expect(await prisma.auditLog.count({ where: { action: "order.verify" } })).toBe(1);
  });

  it("allows the Rs 499 webinar after verification, and respects capacity", async () => {
    const w = await createOrder({ userId: studentId, courseId, productType: "webinar", sessionId });
    expect(w.amount).toBe(49900);
    await verifyOrder({ orderId: w.id, actorId: adminId });
    expect(await prisma.webinarBooking.count({ where: { sessionId } })).toBe(1);

    await grantAccess({ userId: otherId, courseId, actorId: adminId });
    await expect(createOrder({ userId: otherId, courseId, productType: "webinar", sessionId })).rejects.toThrow(/full/);
  });

  it("a rejected order cannot be verified", async () => {
    const third = await prisma.user.create({ data: { name: "t", email: "t@test.in", passwordHash: "x" } });
    const o = await createOrder({ userId: third.id, courseId, productType: "material" });
    await rejectOrder({ orderId: o.id, actorId: adminId, note: "no payment found" });
    await expect(verifyOrder({ orderId: o.id, actorId: adminId })).rejects.toBeInstanceOf(OrderError);
  });
});
