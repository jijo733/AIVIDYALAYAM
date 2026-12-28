import QRCode from "qrcode";
import type { Settings } from "./settings";
import { digits } from "./settings";

export interface PaymentInstructions {
  /** manual = student pays by UPI/GPay/call and admin verifies. gateway = hosted checkout (later). */
  mode: "manual" | "gateway";
  amountPaise: number;
  phone: string;
  upiId: string;
  payeeName: string;
  /** upi://pay deep link (opens GPay / PhonePe / Paytm). Empty if no UPI ID is configured. */
  upiLink: string;
  qrDataUrl: string;
}

export interface PaymentProvider {
  id: "manual_upi" | "razorpay";
  buildInstructions(order: { ref: string; amount: number }, settings: Settings): Promise<PaymentInstructions>;
}

/** ACTIVE NOW: pay by GPay / UPI to the phone number or UPI ID; the admin verifies the payment. */
export const manualUpiProvider: PaymentProvider = {
  id: "manual_upi",
  async buildInstructions(order, s) {
    const upiId = (s["contact.upi"] || "").trim();
    const payeeName = s["contact.payeeName"] || "AI Vidyalayam";
    let upiLink = "";
    let qrDataUrl = "";
    if (upiId) {
      const q = new URLSearchParams({
        pa: upiId,
        pn: payeeName,
        am: (order.amount / 100).toFixed(2),
        cu: "INR",
        tn: order.ref,
      });
      upiLink = `upi://pay?${q.toString()}`;
      qrDataUrl = await QRCode.toDataURL(upiLink, { margin: 1, width: 280 });
    }
    return {
      mode: "manual",
      amountPaise: order.amount,
      phone: digits(s["contact.phone"]),
      upiId,
      payeeName,
      upiLink,
      qrDataUrl,
    };
  },
};

/**
 * LATER: after the company is registered. See README -> "Enable Razorpay later".
 * The rest of the app (orders table, verify -> enrollment) does not change; this adapter should
 * create a Razorpay order and a webhook should call verifyOrder() once the signature is valid.
 */
export const razorpayProvider: PaymentProvider = {
  id: "razorpay",
  async buildInstructions() {
    throw new Error("Razorpay is not enabled yet. Set PAYMENT_PROVIDER=manual or finish the integration (see README).");
  },
};

export function getPaymentProvider(): PaymentProvider {
  return process.env.PAYMENT_PROVIDER === "razorpay" ? razorpayProvider : manualUpiProvider;
}
