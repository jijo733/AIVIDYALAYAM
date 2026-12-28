import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { siteUrl } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const courses = await prisma.course.findMany({ where: { status: { in: ["live", "coming_soon"] } }, select: { slug: true, updatedAt: true } });
  const fixed = ["", "/courses", "/webinars", "/about", "/contact", "/privacy", "/terms", "/refund", "/delivery"];
  return [
    ...fixed.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...courses.map((c) => ({ url: `${base}/courses/${c.slug}`, lastModified: c.updatedAt, changeFrequency: "weekly" as const, priority: 0.9 })),
  ];
}
