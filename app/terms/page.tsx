import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of Use", alternates: { canonical: "/terms" } };

export default function Page() {
  return (
    <LegalPage title="Terms of Use" sub="The simple rules for using our website and courses.">
      {(s) => (
        <>
          <p>By using this website you agree to these terms. The service is provided by {s["legal.name"]}.</p>
          <h2>Our courses</h2>
          <ul>
            <li><strong>Study material (₹199 per course, unless shown otherwise):</strong> self-paced content. It does not include live training.</li>
            <li><strong>Live webinar (₹499 per session, unless shown otherwise):</strong> optional live session, open to learners who hold the study material of that course.</li>
            <li>Prices and dates may change; the price shown when you order is the price you pay.</li>
          </ul>
          <h2>Your account</h2>
          <p>Keep your password private. Access is for one person - please do not share your login or copy and resell the material. We may suspend accounts that misuse the service.</p>
          <h2>Payments</h2>
          <p>We currently accept payment by UPI / GPay to the number shown on the site. Access is given after we verify your payment.</p>
          <h2>Content</h2>
          <p>All lessons, notes and templates belong to {s["legal.name"]} and are for your personal learning. AI tools change quickly; we teach in good faith but cannot guarantee specific results.</p>
          <h2>Contact</h2>
          <p>Questions? Call {s["contact.phone"]}.</p>
        </>
      )}
    </LegalPage>
  );
}
