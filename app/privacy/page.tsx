import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function Page() {
  return (
    <LegalPage title="Privacy Policy" sub="How we handle your personal information.">
      {(s) => (
        <>
          <p>{s["brand.siteName"]} (&quot;we&quot;, operated by {s["legal.name"]}) respects your privacy. This page explains what we collect and why, in line with India&apos;s Digital Personal Data Protection Act, 2023.</p>
          <h2>What we collect</h2>
          <ul>
            <li>Name, email address and phone / WhatsApp number when you create an account, enrol or send us a message.</li>
            <li>Payment details you share with us: UPI transaction number and any screenshot you upload. We never see or store your card, bank or UPI PIN details.</li>
            <li>Learning activity such as the lessons you mark as complete and the webinars you book.</li>
            <li>With your permission (cookie banner): anonymous usage and advertising data from Google and Meta tools.</li>
          </ul>
          <h2>How we use it</h2>
          <ul>
            <li>To give you access to your courses and webinars and to verify payments.</li>
            <li>To contact you about your account, sessions and - if you agreed - course updates.</li>
            <li>To improve the website and measure our advertising.</li>
          </ul>
          <h2>Sharing</h2>
          <p>We do not sell your data. We share it only with service providers needed to run the site (hosting, database, email, analytics and advertising platforms you consented to) or when the law requires.</p>
          <h2>Your choices</h2>
          <p>You can ask us to view, correct or delete your data, or stop marketing messages, at any time by calling {s["contact.phone"]}{s["contact.email"] ? ` or emailing ${s["contact.email"]}` : ""}. You can refuse cookies using the cookie banner.</p>
          <h2>Security</h2>
          <p>Passwords are stored in encrypted form. Course files are available only to enrolled learners and our team. No online system is perfectly secure, so please keep your password private.</p>
        </>
      )}
    </LegalPage>
  );
}
