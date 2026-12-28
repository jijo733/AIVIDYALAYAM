import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { homeFor } from "@/lib/constants";
import { LoginForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const user = await getCurrentUser();
  const next = safeNext(searchParams.next) ?? undefined;
  if (user) redirect(next ?? homeFor(user.role));
  return (
    <section className="section">
      <div className="container-x max-w-md">
        <div className="card">
          <h1 className="text-2xl sm:text-3xl">Welcome back</h1>
          <p className="mt-1 text-sm text-ink/70">Students, teachers and admins all log in here.</p>
          <div className="mt-5"><LoginForm next={next} /></div>
          <p className="mt-5 text-center text-sm text-ink/70">
            New here? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-primary">Create a free account</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
