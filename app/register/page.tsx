import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { homeFor } from "@/lib/constants";
import { RegisterForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Create your free account", robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: { next?: string } }) {
  const user = await getCurrentUser();
  const next = safeNext(searchParams.next) ?? undefined;
  if (user) redirect(next ?? homeFor(user.role));
  return (
    <section className="section">
      <div className="container-x max-w-md">
        <div className="card">
          <h1 className="text-2xl sm:text-3xl">Create your account</h1>
          <p className="mt-1 text-sm text-ink/70">It is free. You only pay when you choose a course.</p>
          <div className="mt-5"><RegisterForm next={next} /></div>
          <p className="mt-5 text-center text-sm text-ink/70">
            Already registered? <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-primary">Log in</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
