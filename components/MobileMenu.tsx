"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export interface NavLink {
  href: string;
  label: string;
}

/** Hamburger menu for phones and tablets. */
export function MobileMenu({ links, extra }: { links: NavLink[]; extra: NavLink[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        className="flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-primary/10"
      >
        {open ? <X size={24} /> : <Menu size={24} />}
      </button>
      {open && (
        <nav className="absolute inset-x-0 top-full border-t border-primary/10 bg-white px-4 pb-5 pt-2 shadow-soft">
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-base font-semibold hover:bg-primary/5">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-col gap-2 border-t border-primary/10 pt-3">
            {extra.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="btn btn-outline">
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
