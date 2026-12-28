import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSettings, waLink } from "@/lib/settings";
import { LeadForm } from "@/components/LeadForm";
import { TrackedLink } from "@/components/TrackedLink";
import { PageHeader, PaymentStrip } from "@/components/ui";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Call, WhatsApp or send a message to AI Vidyalayam. Pay via GPay / UPI or ask any question about our AI courses.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const s = await getSettings();
  const phone = s["contact.phone"];
  const tel = `tel:+91${phone.replace(/\D/g, "").slice(-10)}`;
  return (
    <>
      <PageHeader eyebrow="Contact" title="We are happy to help" sub="Call us, WhatsApp us, or leave your details and we will get back to you." />
      <section className="section">
        <div className="container-x grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <TrackedLink href={tel} event="call_click" className="card card-hover flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Phone /></span>
              <span><span className="block text-sm text-ink/60">Call or pay via GPay</span><span className="text-xl font-extrabold">{phone}</span></span>
            </TrackedLink>
            <TrackedLink href={waLink(s, "Hi, I have a question about AI Vidyalayam")} event="whatsapp_click" target="_blank" className="card card-hover flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700"><MessageCircle /></span>
              <span><span className="block text-sm text-ink/60">WhatsApp</span><span className="text-xl font-extrabold">Chat with us</span></span>
            </TrackedLink>
            {s["contact.email"] && (
              <a href={`mailto:${s["contact.email"]}`} className="card card-hover flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/20"><Mail /></span>
                <span><span className="block text-sm text-ink/60">Email</span><span className="text-lg font-bold">{s["contact.email"]}</span></span>
              </a>
            )}
            <div className="card flex items-center gap-4"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><MapPin /></span><span>{s["contact.address"]}</span></div>
            <PaymentStrip settings={s} compact />
          </div>
          <div id="request"><LeadForm source="contact" title="Send us a message" sub="Share your details and what you would like to learn. We will contact you on WhatsApp or email." button="Send" withTopic /></div>
        </div>
      </section>
    </>
  );
}
