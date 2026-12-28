export type TrackParams = Record<string, string | number | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

const META_EVENT: Record<string, string> = {
  view_item: "ViewContent",
  begin_checkout: "InitiateCheckout",
  generate_lead: "Lead",
  purchase: "Purchase",
};

/** Send an event to GTM / GA4 / Meta Pixel (they only exist after the visitor accepts cookies). */
export function trackEvent(name: string, params: TrackParams = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer?.push({ event: name, ...params });
  window.gtag?.("event", name, params);
  const metaName = META_EVENT[name];
  if (window.fbq) {
    if (metaName) window.fbq("track", metaName, params.value ? { value: params.value, currency: "INR" } : {});
    else window.fbq("trackCustom", name, params);
  }
}
