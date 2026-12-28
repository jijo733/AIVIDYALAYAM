import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container-x text-center">
        <p className="chip">404</p>
        <h1 className="mt-4">We couldn&apos;t find that page</h1>
        <p className="mx-auto mt-3 max-w-md text-ink/70">The link may be old or mistyped. Let&apos;s get you back on track.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">Go to home</Link>
          <Link href="/courses" className="btn btn-outline">Browse courses</Link>
        </div>
      </div>
    </section>
  );
}
