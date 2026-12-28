import Link from "next/link";
import { ArrowRight, BookOpen, Check, Phone, Smartphone, Video } from "lucide-react";
import { TrackedLink } from "./TrackedLink";
import { formatINR } from "@/lib/format";
import type { Settings } from "@/lib/settings";

export function Flash({ searchParams }: { searchParams?: { err?: string; ok?: string } }) {
  if (searchParams?.err) return <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{searchParams.err}</p>;
  if (searchParams?.ok) return <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{searchParams.ok}</p>;
  return null;
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function SectionTitle({ eyebrow, title, sub, center = true }: { eyebrow?: string; title: string; sub?: string; center?: boolean }) {
  return (
    <div className={`mb-8 sm:mb-10 ${center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      {eyebrow && <p className="chip mb-3">{eyebrow}</p>}
      <h2>{title}</h2>
      {sub && <p className="mt-3 text-ink/70">{sub}</p>}
    </div>
  );
}

export function PageHeader({ title, sub, eyebrow }: { title: string; sub?: string; eyebrow?: string }) {
  return (
    <div className="border-b border-primary/10 bg-gradient-to-b from-primary/10 to-transparent">
      <div className="container-x py-10 sm:py-14">
        {eyebrow && <p className="chip mb-3">{eyebrow}</p>}
        <h1>{title}</h1>
        {sub && <p className="mt-3 max-w-2xl text-lg text-ink/70">{sub}</p>}
      </div>
    </div>
  );
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="space-y-3">
      {items.map((f) => (
        <details key={f.q} className="group card !p-0">
          <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-semibold marker:hidden">
            {f.q}
            <span className="text-primary transition group-open:rotate-45 text-2xl leading-none">+</span>
          </summary>
          <p className="px-5 pb-4 text-ink/75">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function Steps({ priceMaterial, priceWebinar }: { priceMaterial: number; priceWebinar: number }) {
  const steps = [
    { icon: BookOpen, title: `Learn - ${formatINR(priceMaterial)}`, text: "Get the self-paced study material for a course. Study at your own speed, on any phone." },
    { icon: Video, title: `Train live - ${formatINR(priceWebinar)}`, text: "Join a live webinar session with the founder to practise and ask questions (optional)." },
    { icon: Smartphone, title: "Use AI at work", text: "Apply what you learnt to save time in your office, studies or business." },
  ];
  return (
    <ol className="grid gap-4 sm:grid-cols-3">
      {steps.map((s, i) => (
        <li key={s.title} className="card card-hover relative">
          <span className="absolute right-4 top-4 text-4xl font-extrabold text-primary/10">{i + 1}</span>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><s.icon size={24} /></span>
          <h3 className="mt-4">{s.title}</h3>
          <p className="mt-1 text-sm text-ink/70">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export interface CardCourse {
  slug: string;
  title: string;
  summary: string;
  status: string;
  priceMaterial: number;
}

export function CourseCard({ c }: { c: CardCourse }) {
  const soon = c.status === "coming_soon";
  return (
    <Link href={`/courses/${c.slug}`} className="card card-hover group flex h-full flex-col">
      <span className={`chip w-fit ${soon ? "chip-amber" : ""}`}>{soon ? "Coming soon" : "Self-paced + live"}</span>
      <h3 className="mt-3">{c.title}</h3>
      <p className="mt-2 flex-1 text-sm text-ink/70">{c.summary}</p>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-lg font-extrabold text-primary">{soon ? "Notify me" : formatINR(c.priceMaterial)}</span>
        <span className="flex items-center gap-1 text-sm font-semibold text-primary">
          View course <ArrowRight size={16} className="transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

/** "Pay via GPay / Call" box - shown on the home, course and contact pages. */
export function PaymentStrip({ settings, compact = false }: { settings: Settings; compact?: boolean }) {
  const phone = settings["contact.phone"];
  const tel = `tel:+91${phone.replace(/\D/g, "").slice(-10)}`;
  return (
    <div className={`rounded-xl2 border border-primary/15 bg-gradient-to-br from-primary/5 to-accent/10 ${compact ? "p-4" : "p-5 sm:p-6"}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Easy payment - no card needed</p>
          <p className="mt-1 text-lg font-bold">Pay via GPay / UPI to <span className="whitespace-nowrap text-primary">{phone}</span></p>
          <ul className="mt-2 space-y-1 text-sm text-ink/70">
            <li className="flex items-center gap-2"><Check size={16} className="text-emerald-600" /> Pay on GPay, PhonePe, Paytm or any UPI app</li>
            <li className="flex items-center gap-2"><Check size={16} className="text-emerald-600" /> Send us the transaction number - access opens after verification</li>
          </ul>
        </div>
        <TrackedLink href={tel} event="call_click" className="btn btn-accent shrink-0">
          <Phone size={18} /> Call {phone}
        </TrackedLink>
      </div>
    </div>
  );
}
