import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { SEED_COURSES } from "./courseData";

const prisma = new PrismaClient();

async function upsertUser(name: string, email: string, password: string, role: string, onlyCreate = false) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && onlyCreate) return existing;
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.upsert({
    where: { email },
    create: { name, email, passwordHash, role },
    update: { name, passwordHash, role, active: true },
  });
}

async function main() {
  // 1. Superuser (always available so you can never be locked out)
  const email = process.env.SUPERUSER_EMAIL;
  const password = process.env.SUPERUSER_PASSWORD;
  if (!email || !password || password.length < 8) {
    throw new Error("Set SUPERUSER_EMAIL and SUPERUSER_PASSWORD (min 8 characters) before seeding.");
  }
  await upsertUser(process.env.SUPERUSER_NAME || "Superuser", email.toLowerCase(), password, "SUPERUSER");
  console.log(`Superuser ready: ${email}`);

  // 2. Launch courses (existing courses are NOT overwritten, so your edits are safe)
  let order = 1;
  for (const c of SEED_COURSES) {
    const exists = await prisma.course.findUnique({ where: { slug: c.slug } });
    if (!exists) {
      await prisma.course.create({
        data: {
          slug: c.slug,
          title: c.title,
          subtitle: c.subtitle,
          summary: c.summary,
          description: c.description,
          audience: c.audience,
          status: "live",
          sortOrder: order,
          learnText: c.learn.join("\n"),
          outlineText: c.outline.map(([t, d]) => `${t} :: ${d}`).join("\n"),
          faqText: c.faq.map(([q, a]) => `${q} :: ${a}`).join("\n"),
          seoTitle: c.seoTitle,
          seoDescription: c.seoDescription,
        },
      });
      console.log(`Course created: ${c.slug}`);
    }
    order++;
  }

  // 3. Optional demo accounts for local testing only
  if (process.env.SEED_DEMO === "1") {
    const admin = await upsertUser("Demo Admin", "admin@aividyalayam.local", "Admin@12345", "ADMIN", true);
    const teacher = await upsertUser("Demo Teacher", "teacher@aividyalayam.local", "Teacher@12345", "TEACHER", true);
    await upsertUser("Demo Student", "student@aividyalayam.local", "Student@12345", "STUDENT", true);
    const first = await prisma.course.findUnique({ where: { slug: "ai-basics" } });
    if (first) {
      await prisma.course.update({ where: { id: first.id }, data: { teachers: { connect: { id: teacher.id } } } });
      const hasMaterial = await prisma.material.count({ where: { courseId: first.id } });
      if (!hasMaterial) {
        await prisma.material.create({
          data: { courseId: first.id, title: "Welcome - start here (sample)", type: "link", url: "https://aividyalayam.com", sortOrder: 1, isPreview: true },
        });
      }
    }
    console.log(`Demo users created (admin ${admin.email}, teacher, student) - do NOT use SEED_DEMO in production.`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
