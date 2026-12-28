import type { Metadata, Viewport } from "next";
import { getSettings, siteUrl, themeCss } from "@/lib/settings";
import { getCurrentUser } from "@/lib/auth";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBar } from "@/components/MobileBar";
import { CookieConsent, Tracking } from "@/components/Consent";
import "./globals.css";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const name = s["brand.siteName"];
  const banner = s["brand.banner"];
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${name} - ${s["brand.tagline"]}`, template: `%s | ${name}` },
    description: s["hero.subheadline"],
    applicationName: name,
    icons: { icon: s["brand.favicon"], apple: s["brand.favicon"] },
    openGraph: {
      type: "website",
      siteName: name,
      locale: "en_IN",
      title: `${name} - ${s["brand.tagline"]}`,
      description: s["hero.subheadline"],
      images: banner ? [{ url: banner }] : undefined,
    },
    twitter: { card: "summary_large_image" },
    verification: s["tracking.googleVerification"] ? { google: s["tracking.googleVerification"] } : undefined,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, user] = await Promise.all([getSettings(), getCurrentUser()]);
  const gtm = settings["tracking.gtm"].trim();
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <style dangerouslySetInnerHTML={{ __html: themeCss(settings) }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
          Skip to content
        </a>
        {settings["announcement.enabled"] === "true" && settings["announcement.text"] && (
          <div className="bg-primary px-4 py-2 text-center text-xs font-semibold text-white sm:text-sm">{settings["announcement.text"]}</div>
        )}
        <Header settings={settings} user={user} />
        <main id="main">{children}</main>
        <Footer settings={settings} />
        <MobileBar settings={settings} />
        <CookieConsent />
        <Tracking gtm={gtm} ga4={settings["tracking.ga4"].trim()} pixel={settings["tracking.metaPixel"].trim()} />
      </body>
    </html>
  );
}
