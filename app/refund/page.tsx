import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Refund & Cancellation Policy", alternates: { canonical: "/refund" } };

export default function Page() {
  return (
    <LegalPage title="Refund & Cancellation Policy" sub="Fair and simple.">
      {(s) => (
        <>
          <h2>Study material</h2>
          <ul>
            <li>Because the material is a digital product that opens as soon as payment is verified, it is generally non-refundable once access has been given.</li>
            <li>We will refund (or fix) the following: you paid but did not receive access within 48 hours, you paid twice for the same course, or the material is clearly not as described.</li>
          </ul>
          <h2>Live webinars</h2>
          <ul>
            <li>If we cancel or reschedule a session, you can move to another session or get a full refund.</li>
            <li>If you cannot attend, tell us at least 24 hours before the session and we will move you to a later session where possible.</li>
          </ul>
          <h2>How refunds are made</h2>
          <p>Approved refunds are returned to the UPI account you paid from within 7 working days. To ask for a refund, call {s["contact.phone"]}{s["contact.email"] ? ` or email ${s["contact.email"]}` : ""} with your order number.</p>
        </>
      )}
    </LegalPage>
  );
}
