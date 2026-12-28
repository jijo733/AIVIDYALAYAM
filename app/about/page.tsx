import type { Metadata } from "next";
import { Award, GraduationCap, Heart, Target } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { SafeImage } from "@/components/SafeImage";
import { PageHeader } from "@/components/ui";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About the Founder - Jijo Malayil",
  description: "AI Vidyalayam was started by Jijo Malayil, with 15 years of IT experience and a Master's from NIT Calicut, to make practical AI education simple and affordable.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader eyebrow="About us" title={s["brand.tagline"]} sub="Why AI Vidyalayam exists and who is behind it." />
      <section className="section">
        <div className="container-x grid gap-6 md:grid-cols-2">
          <div className="card"><Target className="text-primary" /><h2 className="mt-3 text-xl">Our mission</h2><p className="mt-2 text-ink/80">{s["brand.mission"]}</p></div>
          <div className="card"><Heart className="text-accent" /><h2 className="mt-3 text-xl">Our vision</h2><p className="mt-2 text-ink/80">{s["brand.vision"]}</p></div>
        </div>
      </section>
      <section className="section bg-white">
        <div className="container-x grid items-center gap-8 md:grid-cols-[auto_1fr]">
          <SafeImage
            src={s["founder.photo"]}
            alt={s["founder.name"]}
            className="mx-auto h-48 w-48 rounded-full object-cover shadow-soft"
            fallback={<div className="mx-auto flex h-48 w-48 items-center justify-center rounded-full bg-primary text-6xl font-extrabold text-white shadow-soft">{s["founder.name"].split(" ").map((w) => w[0]).slice(0, 2).join("")}</div>}
          />
          <div>
            <h2>{s["founder.name"]}</h2>
            <p className="font-semibold text-primary">{s["founder.title"]}</p>
            <p className="mt-3 text-ink/80">{s["founder.bio"]}</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              <li className="card flex items-center gap-3 !p-4"><Award className="text-primary" /><span className="text-sm font-semibold">15 years of IT experience</span></li>
              <li className="card flex items-center gap-3 !p-4"><GraduationCap className="text-primary" /><span className="text-sm font-semibold">Master&apos;s in Computer Applications, NIT Calicut</span></li>
            </ul>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-x text-center">
          <h2>Ready to begin?</h2>
          <p className="mt-2 text-ink/70">Pick a course and start learning today.</p>
          <Link href="/courses" className="btn btn-primary mt-5">Browse courses</Link>
        </div>
      </section>
    </>
  );
}
