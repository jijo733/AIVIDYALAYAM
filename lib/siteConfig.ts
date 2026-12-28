/**
 * Every piece of site content that the Superuser / Admin can change from
 * Admin -> Site Settings (logo, banner, texts, colours, contact, tracking ...).
 * `default` is used until a value is saved in the database.
 */
export type FieldType = "text" | "textarea" | "image" | "color" | "toggle";

export interface SettingField {
  key: string;
  label: string;
  group: string;
  type: FieldType;
  default: string;
  help?: string;
}

export const SETTING_FIELDS: SettingField[] = [
  // ---- Logo & banners ----
  { key: "brand.logo", label: "Main logo", group: "Logo & banners", type: "image", default: "/brand/AIVidyalayamLOGO.jpg", help: "Shown in the header, footer and login pages. PNG/JPG/WebP, max 2 MB." },
  { key: "brand.banner", label: "Home page banner image", group: "Logo & banners", type: "image", default: "/brand/AIV-LOGO-Banner.jpg", help: "Big picture on the home page and the image used when the site is shared on WhatsApp / social media." },
  { key: "brand.favicon", label: "Favicon (small browser icon)", group: "Logo & banners", type: "image", default: "/brand/AIVidyalayam-favicon.jpg", help: "Square image works best." },
  { key: "founder.photo", label: "Founder photo", group: "Logo & banners", type: "image", default: "", help: "Optional. Leave empty to show initials." },

  // ---- Brand text ----
  { key: "brand.siteName", label: "Site name", group: "Brand text", type: "text", default: "AI Vidyalayam" },
  { key: "brand.tagline", label: "Tagline", group: "Brand text", type: "text", default: "Accessible AI Learning for a Smarter Tomorrow" },
  { key: "brand.mission", label: "Mission", group: "Brand text", type: "textarea", default: "To make practical artificial intelligence education simple, affordable, and accessible to everyone." },
  { key: "brand.vision", label: "Vision", group: "Brand text", type: "textarea", default: "A world where anyone, regardless of background, can understand and use AI to build a better future." },

  // ---- Home page ----
  { key: "hero.headline", label: "Home headline", group: "Home page", type: "text", default: "Learn AI the simple way - from zero to confident" },
  { key: "hero.subheadline", label: "Home sub-headline", group: "Home page", type: "textarea", default: "Easy, practical AI lessons for students, government employees and complete beginners. Start with self-paced study material for just ₹199, then join live webinars for ₹499 a session." },
  { key: "announcement.enabled", label: "Show top announcement bar", group: "Home page", type: "toggle", default: "true" },
  { key: "announcement.text", label: "Announcement text", group: "Home page", type: "text", default: "Self-paced AI material for just ₹199 - live webinars at ₹499 per session." },

  // ---- Founder ----
  { key: "founder.name", label: "Founder name", group: "Founder", type: "text", default: "Jijo Malayil" },
  { key: "founder.title", label: "Founder title", group: "Founder", type: "text", default: "Founder & Lead Trainer" },
  { key: "founder.bio", label: "Founder bio", group: "Founder", type: "textarea", default: "Jijo Malayil has 15 years of experience in IT and holds a Master's degree in Computer Applications from NIT Calicut. He started AI Vidyalayam to explain AI in plain language, so that anyone - whatever their background - can use it confidently at work and in life." },

  // ---- Contact & payment ----
  { key: "contact.phone", label: "Support / pay phone number", group: "Contact & payment", type: "text", default: "9993133389", help: "Shown everywhere as the Call and GPay number." },
  { key: "contact.whatsapp", label: "WhatsApp number (with country code)", group: "Contact & payment", type: "text", default: "919993133389", help: "Digits only, e.g. 919993133389" },
  { key: "contact.email", label: "Support email", group: "Contact & payment", type: "text", default: "" },
  { key: "contact.upi", label: "UPI ID", group: "Contact & payment", type: "text", default: "", help: "Example: yourname@okaxis. When filled, the pay page shows a QR code and a 'Pay with GPay' button for the exact amount." },
  { key: "contact.payeeName", label: "Name shown in the UPI app", group: "Contact & payment", type: "text", default: "AI Vidyalayam" },
  { key: "contact.address", label: "Address / location line (footer)", group: "Contact & payment", type: "text", default: "India" },
  { key: "legal.name", label: "Legal / display name (policies, receipts)", group: "Contact & payment", type: "text", default: "Jijo Malayil (AI Vidyalayam)", help: "Change this when your company is registered." },

  // ---- Colours ----
  { key: "theme.primary", label: "Main colour", group: "Colours", type: "color", default: "#4F46E5", help: "Buttons, links, highlights." },
  { key: "theme.accent", label: "Accent colour", group: "Colours", type: "color", default: "#F59E0B", help: "Call-to-action buttons and small highlights." },
  { key: "theme.surface", label: "Page background", group: "Colours", type: "color", default: "#FBF8F3", help: "Soft cream works well." },
  { key: "theme.ink", label: "Text colour", group: "Colours", type: "color", default: "#1F2937" },

  // ---- Tracking ----
  { key: "tracking.gtm", label: "Google Tag Manager ID", group: "Marketing & tracking", type: "text", default: "", help: "Looks like GTM-XXXXXXX. Loaded only after the visitor accepts cookies." },
  { key: "tracking.ga4", label: "Google Analytics 4 ID (only if not using GTM)", group: "Marketing & tracking", type: "text", default: "", help: "Looks like G-XXXXXXXXXX." },
  { key: "tracking.metaPixel", label: "Meta (Facebook) Pixel ID", group: "Marketing & tracking", type: "text", default: "" },
  { key: "tracking.googleVerification", label: "Google Search Console verification code", group: "Marketing & tracking", type: "text", default: "", help: "The content value of the google-site-verification meta tag." },
];

export const SETTING_DEFAULTS: Record<string, string> = Object.fromEntries(
  SETTING_FIELDS.map((f) => [f.key, f.default]),
);

export const SETTING_GROUPS = Array.from(new Set(SETTING_FIELDS.map((f) => f.group)));
