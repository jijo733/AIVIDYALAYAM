"use client";

import { useEffect } from "react";
import { useFormState } from "react-dom";
import { submitLead } from "@/app/actions/orders";
import { FormMessage, SubmitButton } from "./FormBits";
import { trackEvent } from "@/lib/analytics";

export function LeadForm({
  source,
  courseInterest = "",
  title = "Get a free AI starter guide",
  sub = "Leave your details and we will send you simple AI tips and course updates.",
  button = "Send me the free guide",
  withTopic = false,
}: {
  source: string;
  courseInterest?: string;
  title?: string;
  sub?: string;
  button?: string;
  withTopic?: boolean;
}) {
  const [state, action] = useFormState(submitLead, null);
  useEffect(() => {
    if (state?.ok) trackEvent("generate_lead", { source });
  }, [state, source]);

  return (
    <form action={action} className="card space-y-3">
      <div>
        <h3>{title}</h3>
        <p className="mt-1 text-sm text-ink/70">{sub}</p>
      </div>
      <input type="hidden" name="source" value={source} />
      {!withTopic && <input type="hidden" name="courseInterest" value={courseInterest} />}
      {/* honeypot - leave empty */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor={`${source}-name`}>Your name</label>
          <input id={`${source}-name`} name="name" required minLength={2} className="input" autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor={`${source}-email`}>Email</label>
          <input id={`${source}-email`} name="email" type="email" required className="input" autoComplete="email" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor={`${source}-wa`}>WhatsApp number</label>
        <input id={`${source}-wa`} name="whatsapp" inputMode="tel" className="input" autoComplete="tel" placeholder="10-digit mobile number" />
      </div>
      {withTopic && (
        <div>
          <label className="label" htmlFor={`${source}-topic`}>What would you like to learn?</label>
          <input id={`${source}-topic`} name="courseInterest" className="input" placeholder="e.g. AI for accounts, Excel + AI" />
        </div>
      )}
      <label className="flex items-start gap-2 text-xs text-ink/70">
        <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 accent-[rgb(var(--c-primary))]" />
        I agree to receive course updates on WhatsApp / email. I can stop any time.
      </label>
      <FormMessage state={state} />
      <SubmitButton className="btn btn-primary w-full sm:w-auto">{button}</SubmitButton>
    </form>
  );
}
