# AI Vidyalayam - website for aividyalayam.com

*Accessible AI Learning for a Smarter Tomorrow*

Next.js 14 + TypeScript + Tailwind + Prisma. Mobile-first and responsive (phones, tablets, laptops).

**What it has**
- Home, Courses, a landing page per course (data-driven), Webinars, About, Contact, policy pages
- ₹199 study material -> ₹499 live webinar (a webinar can only be booked by someone who owns that course's material)
- **Payments now:** GPay / UPI to **9993133389** or call. The student submits the UPI transaction number; the admin verifies it; access opens. Razorpay can be plugged in later (see the end).
- **4 login types:** Superuser, Admin, Teacher (many), Student (many)
- **Everything editable from the website:** logo, banners, favicon, texts, colours, phone/UPI, tracking IDs (Admin -> Site settings)
- Add new courses with a form (Admin -> Courses -> New course). No coding.
- SEO: server-rendered pages, sitemap.xml, robots.txt, JSON-LD (Course, FAQ, Organization, Breadcrumb), Open Graph
- Marketing: Google Tag Manager / GA4 / Meta Pixel (load only after cookie consent), UTM / gclid / fbclid saved on orders and leads

## Who can do what

| Role | Login goes to | Can do |
|---|---|---|
| **Superuser** | `/admin` | Everything, including creating Admin accounts, changing roles, activity log |
| **Admin** | `/admin` | Verify payments, courses, create teachers/students, webinars, leads, site settings (logo, banners...) |
| **Teacher** | `/teacher` | Only for courses assigned to them: add materials, schedule webinars, see students |
| **Student** | `/dashboard` | Buy courses, study, book webinars |

Everyone logs in at `/login`. Students can register themselves at `/register`. Admins create Teachers.

## 1. Run it on your Mac

```bash
cd aividyalayam
cp /Users/jijomalayilvarghese/.bob/playground/AIVIDYALAYAM/*.jpg public/brand/   # your 3 logo files
npm install
cp .env.example .env        # then edit .env (see below)
npm run db:push             # creates the local database
npm run db:seed             # creates the Superuser + the 5 launch courses
npm run dev                 # open http://localhost:3000
```

In `.env` set `SUPERUSER_EMAIL` and `SUPERUSER_PASSWORD` (your own login) and a long random `AUTH_SECRET`
(`openssl rand -base64 48`). Keep `SEED_DEMO=0` unless you want demo accounts for testing.

## 2. Put it on the internet (aividyalayam.com)

Recommended and free to start: **GitHub + Vercel (website) + Neon or Supabase (database)**.

### Step A - Put the code on GitHub
1. Create a free account at github.com and a new **private** repository, e.g. `aividyalayam`.
2. In the project folder:
   ```bash
   git init && git add . && git commit -m "AI Vidyalayam website"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/aividyalayam.git
   git push -u origin main
   ```
   (`.env` and the database file are ignored by git, so no secrets are uploaded.)

### Step B - Create the production database (PostgreSQL)
Use **Neon** (neon.tech) - free, simple:
1. Sign up -> New project -> copy the **connection string** (looks like `postgresql://user:pass@ep-xxxx.neon.tech/neondb?sslmode=require`).

(Supabase also works: Project Settings -> Database -> *Connection string* -> use the **Session pooler** one, because Vercel needs IPv4.)

Create the tables and your Superuser **once, from your Mac**:
```bash
DATABASE_URL="PASTE-YOUR-POSTGRES-URL" npm run db:push
DATABASE_URL="PASTE-YOUR-POSTGRES-URL" SUPERUSER_EMAIL="you@yourmail.com" SUPERUSER_PASSWORD="a-strong-password" SEED_DEMO=0 npm run db:seed
```
(The app switches itself from SQLite to PostgreSQL when the URL starts with `postgres`.)
Run `npm run db:push` again against the production URL whenever the database structure changes in a future update.

### Step C - Deploy on Vercel
1. Sign up at vercel.com with GitHub -> **Add New -> Project** -> import `aividyalayam`.
2. Framework is detected automatically (Next.js). Open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | your Postgres connection string |
   | `AUTH_SECRET` | a long random string (`openssl rand -base64 48`) |
   | `SITE_URL` | `https://aividyalayam.com` |
   | `PAYMENT_PROVIDER` | `manual` |

3. Click **Deploy**. You get a temporary address like `aividyalayam.vercel.app` - open it and test.

### Step D - Connect your domain aividyalayam.com
1. Vercel -> your project -> **Settings -> Domains** -> add `aividyalayam.com` and `www.aividyalayam.com`.
2. Vercel shows the DNS records to create. Go to the website where you bought the domain (DNS settings) and add what Vercel shows. Typically:

   | Type | Name / Host | Value |
   |---|---|---|
   | A | `@` | `76.76.21.21` |
   | CNAME | `www` | `cname.vercel-dns.com` |

   Delete any existing "parking" A / CNAME records for `@` and `www` first. **Use the exact values Vercel displays if they differ.**
3. Wait 5 minutes to a few hours. Vercel turns the status green and adds free **HTTPS** automatically. Set `aividyalayam.com` as the main address and let `www` redirect to it.

### Step E - After going live (first hour)
1. Open `https://aividyalayam.com/login` -> log in as Superuser.
2. **Admin -> Site settings:** upload logo / banner (if not copied earlier), enter your **UPI ID** (this switches on the QR code and the "Pay with GPay" button), support email, GTM / Meta Pixel IDs.
3. **Admin -> People:** create your Teacher accounts; **Admin -> Courses:** assign teachers and add materials.
4. Do a test purchase of ₹199 yourself with a Student account.
5. **Google Search Console** -> add `aividyalayam.com` (paste the verification code in Site settings) -> submit `https://aividyalayam.com/sitemap.xml`.
6. Set up Google Ads / Meta campaigns pointing at the course pages, e.g. `https://aividyalayam.com/courses/ai-basics?utm_source=google&utm_medium=cpc&utm_campaign=ai-basics`.

## 3. Everyday tasks

| I want to... | Go to |
|---|---|
| Unlock a course after a student paid | Admin -> Payments -> check your GPay app -> **Verify** |
| Change logo / banners / texts / colours / phone | Admin -> Site settings |
| Add a new course | Admin -> Courses -> New course |
| Add lessons (YouTube / Drive link or PDF) | Admin -> Courses -> (course) -> Study materials (teachers can too) |
| Schedule a webinar | Admin -> Webinars (or inside a course) |
| Create a teacher / reset a password / free access | Admin -> People |
| Download students / payments / leads | CSV buttons in Admin |

## 4. Enable Razorpay later (after company registration)
The database, orders and "verify -> unlock" logic stay the same. You only:
1. Complete Razorpay KYC with your registered business (they require the Privacy, Terms, Refund and Delivery pages - already included).
2. Set `PAYMENT_PROVIDER=razorpay` and add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`.
3. Finish `razorpayProvider` in `lib/payments.ts` (create the Razorpay order, open Checkout on the pay page) and add a webhook route that checks the signature and calls `verifyOrder()` from `lib/orders.ts`.
4. Update **Admin -> Site settings -> Legal name**.

## 5. Project map

```
app/                 pages (public, /dashboard, /teacher, /admin) and server actions (app/actions)
components/          UI pieces (header, footer, forms, course tools ...)
lib/                 auth, orders (payment rules), settings (editable content), payments (provider switch)
prisma/schema.prisma database tables      prisma/seed.ts  superuser + launch courses
public/brand/        your logo files
tests/               automated tests for the payment / access rules   (npm test)
```

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

## Notes
- Uploaded images / PDFs are stored in the database (max 2 MB images, 4 MB files) so hosting stays simple. For videos use YouTube (unlisted) links.
- Student passwords are hashed. There is no email service yet, so password resets are done by an Admin (Admin -> People -> Reset password).
- Meta server-side Conversions API and automatic emails/WhatsApp messages are not included yet.
- The policy pages are sensible drafts - please read them and have them reviewed before launch.
