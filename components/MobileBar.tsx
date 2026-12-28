import Link from "next/link";
import { GraduationCap, MessageCircle, Phone } from "lucide-react";
import { TrackedLink } from "./TrackedLink";
import { waLink, type Settings } from "@/lib/settings";

/** Sticky bottom bar on phones: Call / WhatsApp / Courses - always one tap away. */
export function MobileBar({ settings }: { settings: Settings }) {
  const tel = `tel:+91${settings["contact.phone"].replace(/\D/g, "").slice(-10)}`;
  const cls = "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs font-semibold";
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/15 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="flex">
        <TrackedLink href={tel} event="call_click" className={`${cls} text-primary`}>
          <Phone size={20} /> Call
        </TrackedLink>
        <TrackedLink href={waLink(settings, "Hi, I want to know about the AI courses")} event="whatsapp_click" target="_blank" className={`${cls} text-emerald-700`}>
          <MessageCircle size={20} /> WhatsApp
        </TrackedLink>
        <Link href="/courses" className={`${cls} text-ink`}>
          <GraduationCap size={20} /> Courses
        </Link>
      </div>
    </div>
  );
}
