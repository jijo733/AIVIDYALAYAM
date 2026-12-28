"use client";

import { useEffect } from "react";
import { trackEvent, type TrackParams } from "@/lib/analytics";

/** Fires an analytics event once when the page is shown. `onceKey` stops repeats (e.g. purchase). */
export function TrackEvent({ name, params, onceKey }: { name: string; params?: TrackParams; onceKey?: string }) {
  useEffect(() => {
    if (onceKey) {
      const k = `aiv_ev_${onceKey}`;
      if (localStorage.getItem(k)) return;
      localStorage.setItem(k, "1");
    }
    // Wait a moment so GTM / Pixel (loaded after consent) are ready.
    const t = setTimeout(() => trackEvent(name, params), 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
