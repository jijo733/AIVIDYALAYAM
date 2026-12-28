import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/ui";

export async function LegalPage({ title, sub, children }: { title: string; sub?: string; children: (s: Record<string, string>) => React.ReactNode }) {
  const s = await getSettings();
  return (
    <>
      <PageHeader title={title} sub={sub} />
      <section className="section">
        <div className="container-x max-w-3xl">
          <div className="prose-simple">{children(s)}</div>
          <p className="mt-8 text-xs text-ink/50">Last updated: {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
        </div>
      </section>
    </>
  );
}
