import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Check, Video } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getSettings, siteUrl } from "@/lib/settings";
import { startOrder } from "@/app/actions/orders";
import { formatDateTime, formatINR } from "@/lib/format";
import { lines, parseFaq, parseOutline } from "@/lib/courses";
import { Flash, FaqList, JsonLd, PaymentStrip, SectionTitle } from "@/components/ui";
import { SubmitButton } from "@/components/FormBits";
import { LeadForm } from "@/components/LeadForm";
import { TrackEvent } from "@/components/TrackEvent";

type Props = { params: { slug: string }; searchParams: { err?: string; ok?: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await prisma.course.findUnique({ where: { slug: params.slug } });
  if (!c || c.status === "draft") return {};
  const title = c.seoTitle || `${c.title} Course | AI Vidyalayam`;
  const description = c.seoDescription || c.summary;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/courses/${c.slug}` },
    openGraph: { title, description, type: "website", images: c.heroImage ? [{ url: c.heroImage }] : undefined },
  };
}

export default async function CoursePage({ params, searchParams }: Props) {
  const course = await prisma.course.findUnique({
    where: { slug: params.slug },
    include: { teachers: { select: { name: true } } },
  });
  if (!course || course.status === "draft") notFound();

  const [s, user] = await Promise.all([getSettings(), getCurrentUser()]);
  const enrolled = user
    ? await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } } })
    : null;
  const hasAccess = enrolled?.status === "active";
  const sessions = await prisma.webinarSession.findMany({
    where: { courseId: course.id, status: "scheduled", startsAt: { gt: new Date() } },
    orderBy: { startsAt: "asc" },
    take: 4,
  });

  const soon = course.status === "coming_soon";
  const learn = lines(course.learnText);
  const outline = parseOutline(course.outlineText);
  const faq = parseFaq(course.faqText);
  const url = `${siteUrl()}/courses/${course.slug}`;
  const returnTo = `/courses/${course.slug}`;

  const enrolButton = hasAccess ? (
    <Link href={`/dashboard/courses/${course.slug}`} className="btn btn-primary w-full sm:w-auto">Open my course</Link>
  ) : (
    <form action={startOrder} className="w-full sm:w-auto">
      <input type="hidden" name="courseId" value={course.id} />
      <input type="hidden" name="productType" value="material" />
      <input type="hidden" name="returnTo" value={returnTo} />
      <SubmitButton className="btn btn-accent w-full text-base sm:w-auto">Get study material - {formatINR(course.priceMaterial)}</SubmitButton>
    </form>
  );

  return (
    <div className="pb-16 md:pb-0">
      <TrackEvent name="view_item" params={{ item_name: course.title, value: course.priceMaterial / 100 }} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Course",
            name: course.title,
            description: course.summary || course.description,
            url,
            provider: { "@type": "Organization", name: s["brand.siteName"], sameAs: siteUrl() },
            offers: { "@type": "Offer", price: (course.priceMaterial / 100).toFixed(2), priceCurrency: "INR", availability: "https://schema.org/InStock", url },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: siteUrl() },
              { "@type": "ListItem", position: 2, name: "Courses", item: `${siteUrl()}/courses` },
              { "@type": "ListItem", position: 3, name: course.title, item: url },
            ],
          },
          ...(faq.length
            ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }]
            : []),
        ]}
      />

      {/* Hero */}
      <section className="border-b border-primary/10 bg-gradient-to-b from-primary/10 to-transparent">
        <div className="container-x grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <nav className="mb-3 text-sm text-ink/60" aria-label="Breadcrumb">
              <Link href="/courses" className="hover:text-primary">Courses</Link> / {course.title}
            </nav>
            <h1>{course.title}</h1>
            <p className="mt-3 text-lg text-ink/75">{course.subtitle || course.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip">No prior knowledge needed</span>
              <span className="chip">Study on your phone</span>
              <span className="chip">Optional live webinar</span>
            </div>
            <div className="mt-6 max-w-md">
              <Flash searchParams={searchParams} />
              {soon ? <p className="chip chip-amber">Coming soon - join the waiting list below</p> : enrolButton}
            </div>
          </div>
          <div className="card">
            <p className="text-sm font-semibold text-ink/60">Two simple options</p>
            <div className="mt-3 space-y-3">
              <div className="flex items-start gap-3"><BookOpen className="mt-1 text-primary" size={20} />
                <div><p className="font-bold">{formatINR(course.priceMaterial)} - Study material</p><p className="text-sm text-ink/70">Self-paced lessons, notes and templates. No live training.</p></div></div>
              <div className="flex items-start gap-3"><Video className="mt-1 text-primary" size={20} />
                <div><p className="font-bold">{formatINR(course.priceWebinar)} - Live webinar session</p><p className="text-sm text-ink/70">Optional. Train live with the founder. Open to learners who have the material.</p></div></div>
            </div>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-12">
            {course.description && (
              <div><SectionTitle center={false} title="About this course" /><p className="whitespace-pre-line text-ink/80">{course.description}</p></div>
            )}
            {learn.length > 0 && (
              <div>
                <SectionTitle center={false} title="What you will learn" />
                <ul className="grid gap-3 sm:grid-cols-2">
                  {learn.map((l) => (
                    <li key={l} className="card flex items-start gap-3 !p-4"><Check className="mt-0.5 shrink-0 text-emerald-600" size={20} /><span className="text-sm">{l}</span></li>
                  ))}
                </ul>
              </div>
            )}
            {outline.length > 0 && (
              <div>
                <SectionTitle center={false} title="Course outline" />
                <ol className="space-y-3">
                  {outline.map((m, i) => (
                    <li key={m.title} className="card flex gap-4 !p-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">{i + 1}</span>
                      <div><p className="font-bold">{m.title}</p>{m.description && <p className="text-sm text-ink/70">{m.description}</p>}</div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {course.audience && (
              <div><SectionTitle center={false} title="Who is this for?" /><p className="text-ink/80">{course.audience}</p></div>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="card">
              <h3>What&apos;s in the {formatINR(course.priceMaterial)} material</h3>
              <ul className="mt-3 space-y-2 text-sm text-ink/80">
                {["Step-by-step lessons", "Notes and cheat-sheets", "Practice prompts and templates", "Open on phone, tablet or computer"].map((i) => (
                  <li key={i} className="flex gap-2"><Check size={16} className="mt-1 text-emerald-600" />{i}</li>
                ))}
              </ul>
              <div className="mt-4">{soon ? null : enrolButton}</div>
            </div>
            <div className="card">
              <h3>Live webinar - {formatINR(course.priceWebinar)}</h3>
              {sessions.length === 0 ? (
                <p className="mt-2 text-sm text-ink/70">New session dates will be announced soon. Get the material now so you are ready.</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {sessions.map((x) => (
                    <li key={x.id} className="rounded-xl bg-primary/5 p-3 text-sm">
                      <p className="font-semibold">{x.title}</p>
                      <p className="text-ink/70">{formatDateTime(x.startsAt)} · {x.durationMin} min</p>
                    </li>
                  ))}
                </ul>
              )}
              <Link href="/webinars" className="btn btn-outline btn-sm mt-3">See all webinars</Link>
            </div>
            <div className="card">
              <p className="chip">Your trainer</p>
              <p className="mt-2 text-lg font-bold">{s["founder.name"]}</p>
              <p className="text-sm text-ink/70">15 years in IT · MCA, NIT Calicut</p>
              {course.teachers.length > 0 && <p className="mt-2 text-sm text-ink/70">With: {course.teachers.map((t) => t.name).join(", ")}</p>}
            </div>
          </aside>
        </div>
      </section>

      <section className="section pt-0"><div className="container-x"><PaymentStrip settings={s} /></div></section>

      {soon && (
        <section className="section pt-0"><div className="container-x max-w-2xl"><LeadForm source={`waitlist-${course.slug}`} courseInterest={course.title} title={`Be first to know about ${course.title}`} button="Join the waiting list" /></div></section>
      )}

      {faq.length > 0 && (
        <section className="section bg-white"><div className="container-x max-w-3xl"><SectionTitle title="Frequently asked questions" /><FaqList items={faq} /></div></section>
      )}

      {/* Sticky mobile enrol bar */}
      {!soon && !hasAccess && (
        <div className="fixed inset-x-0 bottom-[58px] z-30 border-t border-primary/15 bg-white/95 px-3 py-2 backdrop-blur md:hidden">
          <form action={startOrder} className="flex items-center justify-between gap-3">
            <input type="hidden" name="courseId" value={course.id} />
            <input type="hidden" name="productType" value="material" />
            <input type="hidden" name="returnTo" value={returnTo} />
            <span className="text-sm"><span className="block text-xs text-ink/60">Study material</span><span className="text-lg font-extrabold text-primary">{formatINR(course.priceMaterial)}</span></span>
            <SubmitButton className="btn btn-accent btn-sm !px-6">Enrol now</SubmitButton>
          </form>
        </div>
      )}
    </div>
  );
}
