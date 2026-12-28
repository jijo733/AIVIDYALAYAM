import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Digital Delivery Policy", alternates: { canonical: "/delivery" } };

export default function Page() {
  return (
    <LegalPage title="Digital Delivery Policy" sub="How and when you receive your course.">
      {(s) => (
        <>
          <p>All our products are digital. Nothing is shipped.</p>
          <ul>
            <li><strong>Study material:</strong> after you pay by UPI / GPay and submit your transaction number, we verify the payment (usually within a few hours). The course then appears in your dashboard under &quot;My courses&quot;.</li>
            <li><strong>Live webinars:</strong> after verification, the session appears in your dashboard with the meeting link. Links are shared in your dashboard before the session.</li>
            <li>Delivery should happen within 48 hours of payment. If it does not, call {s["contact.phone"]} and we will fix it quickly.</li>
          </ul>
        </>
      )}
    </LegalPage>
  );
}
