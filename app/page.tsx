import Link from "next/link";
import { ArrowRight, Building2, GraduationCap, Lightbulb, Rocket, Sparkles, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSettings, siteUrl } from "@/lib/settings";
import { SafeImage } from "@/components/SafeImage";
import { TrackedLink } from "@/components/TrackedLink";
import { LeadForm } from "@/components/LeadForm";
import { CourseCard, FaqList, JsonLd, PaymentStrip, SectionTitle, Steps } from "@/components/ui";

const AUDIENCE = [
  { icon: Building2, title: "Government employees", text: "Simple AI skills to save time on files, letters, reports and data work." },
  { icon: Sparkles, title: "Complete beginners", text: "Never used AI? Start here. No technical knowledge needed." },
  { icon: GraduationCap, title: "Students", text: "Study smarter, build projects and get ready for the jobs of tomorrow." },
  { icon: Users, title: "Working professionals", text: "Automate repetitive work and become the AI-ready person in your team." },
];

const FAQ = [
  { q: "I know nothing about AI. Can I still learn?", a: "Yes. Every course starts from zero and uses simple language and everyday examples." },
  { q: "What do I get for ₹199?", a: "Self-paced study material for one course - lessons, notes and templates you can open on your phone any time. There is no live training in this tier." },
  { q: "What is the ₹499 webinar?", a: "A live, interactive training session with the founder. It is open to learners who already have the study material, so you come prepared." },
  { q: "How do I pay?", a: "Pay by GPay / any UPI app to our number, then submit the transaction number on the website. You can also call us to pay or ask questions." },
  { q: "How soon do I get access?", a: "After we verify your payment - usually within a few hours. You will see the course in your dashboard." },
];

export default async function HomePage() {
  const [s, courses] = await Promise.all([
    getSettings(),
    prisma.course.findMany({ where: { status: { in: ["live", "coming_soon"] } }, orderBy: { sortOrder: "asc" } }),
  ]);
  const tel = `tel:+91${s["contact.phone"].replace(/\D/g, "").slice(-10)}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "EducationalOrganization",
          name: s["brand.siteName"],
          url: siteUrl(),
          logo: s["brand.logo"].startsWith("http") ? s["brand.logo"] : `${siteUrl()}${s["brand.logo"]}`,
          slogan: s["brand.tagline"],
          description: s["brand.mission"],
          telephone: `+91${s["contact.phone"]}`,
          founder: { "@type": "Person", name: s["founder.name"], jobTitle: s["founder.title"] },
        }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-surface to-surface">
        <div className="container-x grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-2 lg:py-20">
          <div className="fade-up">
            <p className="chip mb-4"><Sparkles size={14} /> {s["brand.tagline"]}</p>
            <h1>{s["hero.headline"]}</h1>
            <p className="mt-4 max-w-xl text-base text-ink/75 sm:text-lg">{s["hero.subheadline"]}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/courses" className="btn btn-primary">Explore courses <ArrowRight size={18} /></Link>
              <TrackedLink href={tel} event="call_click" className="btn btn-outline">Call {s["contact.phone"]}</TrackedLink>
            </div>
            <p className="mt-4 text-sm text-ink/60">No technical knowledge needed · Works on any phone · Pay easily with GPay / UPI</p>
          </div>
          <div className="fade-up">
            <SafeImage
              src={s["brand.banner"]}
              alt={`${s["brand.siteName"]} - ${s["brand.tagline"]}`}
              priority
              className="mx-auto w-full max-w-xl rounded-xl2 border border-primary/10 bg-white object-contain shadow-soft"
              fallback={
                <div className="mx-auto flex aspect-[4/3] w-full max-w-xl items-center justify-center rounded-xl2 bg-gradient-to-br from-primary/15 to-accent/20 p-8 text-center">
                  <div><Rocket className="mx-auto text-primary" size={48} /><p className="mt-3 text-xl font-extrabold text-primary">{s["brand.siteName"]}</p></div>
                </div>
              }
            />
          </div>
        </div>
      </section>

      {/* Journey */}
      <section className="section">
        <div className="container-x">
          <SectionTitle eyebrow="How it works" title="Three simple steps" sub="Start small, learn at your pace, then practise live when you are ready." />
          <Steps priceMaterial={19900} priceWebinar={49900} />
        </div>
      </section>

      {/* Courses */}
      <section className="section bg-white">
        <div className="container-x">
          <SectionTitle eyebrow="Courses" title="Pick a course and start today" sub="Each course has its own page with the full outline." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => <CourseCard key={c.id} c={c} />)}
            <div className="card flex flex-col justify-center border-dashed text-center">
              <Lightbulb className="mx-auto text-accent" size={32} />
              <h3 className="mt-2">More courses coming</h3>
              <p className="mt-1 text-sm text-ink/70">Tell us what you want to learn next.</p>
              <Link href="/contact#request" className="btn btn-outline btn-sm mx-auto mt-3">Request a course</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Audience */}
      <section className="section">
        <div className="container-x">
          <SectionTitle eyebrow="Who is it for?" title="Made for everyone, whatever your background" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCE.map((a) => (
              <div key={a.title} className="card card-hover">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/20 text-ink"><a.icon size={24} /></span>
                <h3 className="mt-4">{a.title}</h3>
                <p className="mt-1 text-sm text-ink/70">{a.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      <section className="section bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="container-x grid gap-6 md:grid-cols-2">
          <div className="card"><p className="chip">Our mission</p><p className="mt-3 text-lg font-semibold">{s["brand.mission"]}</p></div>
          <div className="card"><p className="chip chip-amber">Our vision</p><p className="mt-3 text-lg font-semibold">{s["brand.vision"]}</p></div>
        </div>
      </section>

      {/* Founder */}
      <section className="section">
        <div className="container-x grid items-center gap-8 md:grid-cols-[auto_1fr]">
          <SafeImage
            src={s["founder.photo"]}
            alt={s["founder.name"]}
            className="mx-auto h-40 w-40 rounded-full object-cover shadow-soft"
            fallback={<div className="mx-auto flex h-40 w-40 items-center justify-center rounded-full bg-primary text-5xl font-extrabold text-white shadow-soft">{s["founder.name"].split(" ").map((w) => w[0]).slice(0, 2).join("")}</div>}
          />
          <div className="text-center md:text-left">
            <p className="chip">Meet your trainer</p>
            <h2 className="mt-2">{s["founder.name"]}</h2>
            <p className="font-semibold text-primary">{s["founder.title"]}</p>
            <p className="mt-3 max-w-2xl text-ink/75">{s["founder.bio"]}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 md:justify-start">
              <span className="chip">15 years in IT</span><span className="chip">MCA - NIT Calicut</span>
            </div>
          </div>
        </div>
      </section>

      {/* Payment */}
      <section className="section pt-0">
        <div className="container-x"><PaymentStrip settings={s} /></div>
      </section>

      {/* Lead + FAQ */}
      <section className="section bg-white">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <SectionTitle center={false} eyebrow="Questions" title="Frequently asked questions" />
            <FaqList items={FAQ} />
          </div>
          <div className="lg:pt-24"><LeadForm source="home" /></div>
        </div>
      </section>
    </>
  );
}
