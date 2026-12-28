"use client";

import { trackEvent, type TrackParams } from "@/lib/analytics";
import type { ReactNode } from "react";

/** A normal link that also reports a click event (call / WhatsApp / GPay) to GA4, GTM and Meta. */
export function TrackedLink({
  href,
  event,
  params,
  className,
  children,
  target,
  ariaLabel,
}: {
  href: string;
  event: string;
  params?: TrackParams;
  className?: string;
  children: ReactNode;
  target?: string;
  ariaLabel?: string;
}) {
  return (
    <a
      href={href}
      className={className}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      aria-label={ariaLabel}
      onClick={() => trackEvent(event, params)}
    >
      {children}
    </a>
  );
}
