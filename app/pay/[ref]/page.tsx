import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, Smartphone } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { getPaymentProvider } from "@/lib/payments";
import { isAdminRole, ORDER_STATUS_LABEL } from "@/lib/constants";
import { formatDateTime, formatINR } from "@/lib/format";
import { CopyButton, UtrForm } from "@/components/PayForms";
import { TrackedLink } from "@/components/TrackedLink";
import { TrackEvent } from "@/components/TrackEvent";

export const metadata: Metadata = { title: "Complete your payment", robots: { index: false } };

export default async function PayPage({ params }: { params: { ref: string } }) {
  const user = await requireUser(`/pay/${params.ref}`);
  const order = await prisma.order.findUnique({
    where: { ref: params.ref },
    include: { course: true, session: true },
  });
  if (!order || (order.userId !== user.id && !isAdminRole(user.role))) notFound();

  const s = await getSettings();
  const info = await getPaymentProvider().buildInstructions(order, s);
  const label = order.productType === "webinar" ? `${order.course.title} - live webinar` : `${order.course.title} - study material`;
  const tel = `tel:+91${info.phone.slice(-10)}`;
  const status = order.status;

  return (
    <section className="section">
      <div className="container-x max-w-3xl">
        <TrackEvent name="begin_checkout" params={{ item_name: label, value: order.amount / 100 }} onceKey={`co-${order.ref}`} />
        {status === "verified" && <TrackEvent name="purchase" params={{ item_name: label, value: order.amount / 100, transaction_id: order.ref }} onceKey={`p-${order.ref}`} />}

        <p className="chip">Order {order.ref}</p>
        <h1 className="mt-2 text-2xl sm:text-3xl">{label}</h1>
        <p className="mt-1 text-ink/70">
          {order.session && <>Session: {formatDateTime(order.session.startsAt)} IST · </>}
          Amount to pay: <strong className="text-primary">{formatINR(order.amount)}</strong>
        </p>
        <p className="mt-3">
          Status:{" "}
          <span className={`chip ${status === "verified" ? "chip-green" : status === "rejected" ? "chip-red" : "chip-amber"}`}>{ORDER_STATUS_LABEL[status]}</span>
        </p>

        {status === "verified" && (
          <div className="card mt-6 border-emerald-200 bg-emerald-50">
            <h3>Payment verified - thank you!</h3>
            <p className="mt-1 text-sm">{order.productType === "webinar" ? "Your seat is confirmed. The meeting link is in your dashboard." : "Your course is now open."}</p>
            <Link href={order.productType === "webinar" ? "/dashboard" : `/dashboard/courses/${order.course.slug}`} className="btn btn-primary mt-3">Go to my learning</Link>
          </div>
        )}

        {status === "payment_submitted" && (
          <div className="card mt-6">
            <h3>We received your payment details</h3>
            <p className="mt-1 text-sm text-ink/75">We are checking it now - usually within a few hours. Transaction number: <strong>{order.utr}</strong>. In a hurry? Call <a className="font-semibold text-primary" href={tel}>{info.phone}</a>.</p>
          </div>
        )}

        {status === "rejected" && (
          <div className="card mt-6 border-red-200 bg-red-50">
            <h3>We could not match this payment</h3>
            <p className="mt-1 text-sm">{order.note || "Please call us and we will sort it out quickly."} Call <a className="font-semibold text-primary" href={tel}>{info.phone}</a>.</p>
          </div>
        )}

        {status === "pending" && (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="card">
              <h3>Step 1 - Pay {formatINR(order.amount)}</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-ink/80">
                <li>Open GPay, PhonePe, Paytm or any UPI app.</li>
                <li>Pay <strong>{formatINR(order.amount)}</strong> to <strong className="whitespace-nowrap">{info.phone}</strong>{info.upiId && <> (UPI ID <strong>{info.upiId}</strong>)</>}.</li>
                <li>In the note / remark, write <strong>{order.ref}</strong>.</li>
              </ol>
              {info.qrDataUrl && (
                <div className="mt-4 text-center">
                  <img src={info.qrDataUrl} alt={`UPI QR code to pay ${formatINR(order.amount)}`} width={220} height={220} className="mx-auto rounded-xl border border-primary/10" />
                  <p className="hint">Scan with any UPI app</p>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {info.upiLink && (
                  <TrackedLink href={info.upiLink} event="gpay_click" params={{ value: order.amount / 100 }} className="btn btn-accent btn-sm md:hidden"><Smartphone size={16} /> Pay with GPay / UPI app</TrackedLink>
                )}
                <CopyButton text={info.phone} label="Copy number" />
                {info.upiId && <CopyButton text={info.upiId} label="Copy UPI ID" />}
                <TrackedLink href={tel} event="call_click" className="btn btn-outline btn-sm"><Phone size={16} /> Call to pay</TrackedLink>
              </div>
            </div>
            <div className="card">
              <h3>Step 2 - Tell us you paid</h3>
              <p className="mb-3 mt-1 text-sm text-ink/70">Enter the transaction number from your UPI app. We will verify and open your access.</p>
              <UtrForm orderId={order.id} ref_={order.ref} />
            </div>
          </div>
        )}

        <p className="mt-6 text-sm text-ink/60">Need help? Call {info.phone}. Read our <Link href="/refund" className="underline">refund policy</Link>.</p>
      </div>
    </section>
  );
}
