"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { Check, Copy } from "lucide-react";
import { submitPaymentAction } from "@/app/actions/orders";
import { FormMessage, SubmitButton } from "./FormBits";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-outline btn-sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {
          /* clipboard not available */
        }
      }}
    >
      {done ? <Check size={16} /> : <Copy size={16} />} {done ? "Copied" : label}
    </button>
  );
}

export function UtrForm({ orderId, ref_ }: { orderId: string; ref_: string }) {
  const [state, action] = useFormState(submitPaymentAction, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="ref" value={ref_} />
      <div>
        <label className="label" htmlFor="utr">UPI transaction number (UTR)</label>
        <input id="utr" name="utr" required minLength={8} maxLength={30} className="input" placeholder="e.g. 412345678901" autoComplete="off" />
        <p className="hint">Find it in GPay / PhonePe under the payment details - it is a 12-digit number.</p>
      </div>
      <div>
        <label className="label" htmlFor="shot">Payment screenshot (optional)</label>
        <input id="shot" name="screenshot" type="file" accept="image/*,application/pdf" className="input !py-2" />
        <p className="hint">Max 4 MB.</p>
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn btn-primary w-full" pendingText="Submitting...">I have paid - submit</SubmitButton>
    </form>
  );
}
