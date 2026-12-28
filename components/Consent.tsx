"use client";

import { useEffect, useState } from "react";
import Script from "next/script";

const hasConsent = () => typeof document !== "undefined" && document.cookie.includes("aiv_consent=granted");

/** Loads GTM / GA4 / Meta Pixel ONLY after the visitor has accepted cookies. */
export function Tracking({ gtm, ga4, pixel }: { gtm: string; ga4: string; pixel: string }) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    setOk(hasConsent());
    const on = () => setOk(hasConsent());
    window.addEventListener("aiv-consent", on);
    return () => window.removeEventListener("aiv-consent", on);
  }, []);
  if (!ok) return null;
  return (
    <>
      {gtm && (
        <Script id="gtm" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=document.getElementsByTagName('script')[0],j=document.createElement('script');j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id=${gtm}';f.parentNode.insertBefore(j,f);`}
        </Script>
      )}
      {!gtm && ga4 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga4}');`}
          </Script>
        </>
      )}
      {pixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}

export function CookieConsent() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(!document.cookie.includes("aiv_consent="));
  }, []);
  if (!show) return null;
  const choose = (v: "granted" | "declined") => {
    document.cookie = `aiv_consent=${v}; max-age=${60 * 60 * 24 * 365}; path=/; samesite=lax`;
    setShow(false);
    window.dispatchEvent(new Event("aiv-consent"));
  };
  return (
    <div
      role="dialog"
      aria-label="Cookie notice"
      className="fixed inset-x-3 bottom-20 z-50 mx-auto max-w-xl rounded-xl2 border border-primary/15 bg-white p-4 shadow-soft md:bottom-4"
    >
      <p className="text-sm text-ink/80">
        We use cookies to understand how the site is used and to show relevant ads. You can say no and still use everything.{" "}
        <a href="/privacy" className="font-semibold text-primary underline">
          Privacy policy
        </a>
      </p>
      <div className="mt-3 flex gap-2">
        <button className="btn btn-primary btn-sm" onClick={() => choose("granted")}>
          Accept
        </button>
        <button className="btn btn-outline btn-sm" onClick={() => choose("declined")}>
          No, thanks
        </button>
      </div>
    </div>
  );
}
