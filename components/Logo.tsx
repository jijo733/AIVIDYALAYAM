import Link from "next/link";
import { SafeImage } from "./SafeImage";
import type { Settings } from "@/lib/settings";

export function Logo({ settings, className = "h-10 sm:h-11" }: { settings: Settings; className?: string }) {
  const name = settings["brand.siteName"];
  return (
    <Link href="/" className="flex items-center gap-2" aria-label={`${name} home`}>
      <SafeImage
        src={settings["brand.logo"]}
        alt={`${name} logo`}
        className={`${className} w-auto max-w-[200px] object-contain`}
        priority
        fallback={<span className="text-xl font-extrabold text-primary">{name}</span>}
      />
    </Link>
  );
}
