import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { waLink, type Settings } from "@/lib/settings";

export function Footer({ settings }: { settings: Settings }) {
  const phone = settings["contact.phone"];
  const email = settings["contact.email"];
  return (
    <footer className="mt-10 border-t border-primary/10 bg-white pb-24 md:pb-0">
      <div className="container-x grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo settings={settings} className="h-12" />
          <p className="mt-3 text-sm font-semibold text-primary">{settings["brand.tagline"]}</p>
          <p className="mt-2 text-sm text-ink/70">{settings["brand.mission"]}</p>
        </div>
        <div>
          <h3 className="mb-3 text-base">Learn</h3>
          <ul className="space-y-2 text-sm text-ink/75">
            <li><Link href="/courses" className="hover:text-primary">All courses</Link></li>
            <li><Link href="/webinars" className="hover:text-primary">Live webinars</Link></li>
            <li><Link href="/about" className="hover:text-primary">About the founder</Link></li>
            <li><Link href="/login" className="hover:text-primary">Student login</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-base">Policies</h3>
          <ul className="space-y-2 text-sm text-ink/75">
            <li><Link href="/privacy" className="hover:text-primary">Privacy policy</Link></li>
            <li><Link href="/terms" className="hover:text-primary">Terms of use</Link></li>
            <li><Link href="/refund" className="hover:text-primary">Refund policy</Link></li>
            <li><Link href="/delivery" className="hover:text-primary">Digital delivery</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-base">Talk to us</h3>
          <ul className="space-y-2 text-sm text-ink/75">
            <li className="flex items-center gap-2"><Phone size={16} className="text-primary" /><a href={`tel:+91${phone.replace(/\D/g, "").slice(-10)}`} className="font-semibold hover:text-primary">{phone}</a></li>
            <li className="flex items-center gap-2"><MessageCircle size={16} className="text-primary" /><a href={waLink(settings, "Hi, I have a question about AI Vidyalayam")} className="hover:text-primary" target="_blank" rel="noopener noreferrer">WhatsApp us</a></li>
            {email && <li className="flex items-center gap-2"><Mail size={16} className="text-primary" /><a href={`mailto:${email}`} className="hover:text-primary">{email}</a></li>}
            <li className="flex items-center gap-2"><MapPin size={16} className="text-primary" />{settings["contact.address"]}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary/10 py-4 text-center text-xs text-ink/60">
        © {new Date().getFullYear()} {settings["legal.name"]}. All rights reserved.
      </div>
    </footer>
  );
}
