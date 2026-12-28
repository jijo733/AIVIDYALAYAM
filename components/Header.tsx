import Link from "next/link";
import { Phone } from "lucide-react";
import { Logo } from "./Logo";
import { MobileMenu, type NavLink } from "./MobileMenu";
import { logoutAction } from "@/app/actions/auth";
import { homeFor } from "@/lib/constants";
import type { Settings } from "@/lib/settings";
import type { SessionUser } from "@/lib/auth";

const NAV: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/webinars", label: "Webinars" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header({ settings, user }: { settings: Settings; user: SessionUser | null }) {
  const phone = settings["contact.phone"];
  const extra: NavLink[] = user
    ? [{ href: homeFor(user.role), label: "My account" }]
    : [
        { href: "/login", label: "Login" },
        { href: "/register", label: "Create free account" },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-primary/10 bg-white/95 backdrop-blur">
      <div className="container-x relative flex h-16 items-center justify-between gap-3 sm:h-[72px]">
        <Logo settings={settings} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-4 py-2 text-sm font-semibold text-ink/80 hover:bg-primary/5 hover:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href={`tel:+91${phone.replace(/\D/g, "").slice(-10)}`} className="btn btn-outline btn-sm hidden sm:inline-flex" aria-label={`Call ${phone}`}>
            <Phone size={16} /> {phone}
          </a>
          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <>
                <Link href={homeFor(user.role)} className="btn btn-primary btn-sm">
                  My account
                </Link>
                <form action={logoutAction}>
                  <button className="btn btn-ghost btn-sm" type="submit">
                    Logout
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost btn-sm">
                  Login
                </Link>
                <Link href="/register" className="btn btn-primary btn-sm">
                  Sign up
                </Link>
              </>
            )}
          </div>
          <MobileMenu links={NAV} extra={extra} />
        </div>
      </div>
    </header>
  );
}
