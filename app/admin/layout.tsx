import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/constants";

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const links = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/orders", label: "Payments" },
    { href: "/admin/courses", label: "Courses" },
    { href: "/admin/users", label: "People" },
    { href: "/admin/webinars", label: "Webinars" },
    { href: "/admin/leads", label: "Leads" },
    { href: "/admin/settings", label: "Site settings" },
    ...(user.role === "SUPERUSER" ? [{ href: "/admin/audit", label: "Activity log" }] : []),
  ];
  return (
    <div>
      <div className="border-b border-primary/10 bg-white">
        <div className="container-x">
          <p className="pt-3 text-xs font-semibold uppercase tracking-wide text-ink/50">{ROLE_LABEL[user.role]} panel</p>
          <nav className="-mx-1 flex gap-1 overflow-x-auto pb-2 pt-1" aria-label="Admin">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold text-ink/80 hover:bg-primary/10 hover:text-primary">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="container-x py-8">{children}</div>
    </div>
  );
}
