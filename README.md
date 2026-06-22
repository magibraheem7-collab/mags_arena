# MAG Sports Arena 🏟️

A production-ready booking website for **MAG Sports Arena**, Hyderabad — the premier outdoor sports facility for cricket & football. Built with **Next.js 14**, **Prisma + Supabase Postgres**, **NextAuth** (Google + email/password), and **Razorpay** payments. Deployable to **Vercel** with zero code changes.

## ✨ Features

- **Landing site** — hero, about, features, "who can book", gallery, curated Google-style reviews, contact page with live map.
- **4-step booking flow** — Service → Date & Time → Basic Details → Summary, exactly like the reference UI, with live slot availability and "slots left" counts.
- **Razorpay checkout** — secure online payment with server-side signature verification. Falls back to instant confirmation in dev if keys aren't set.
- **Authentication** — Google OAuth **and** email/password. Logged-in users get a dashboard of all their bookings.
- **Admin CRM** (`/admin`, ADMIN role only) — revenue & booking stats, searchable/filterable bookings table, confirm/cancel actions, and **home-page image management** (upload to Supabase Storage or add by URL, delete).
- SEO: metadata, sitemap, robots. Mobile-first, animated, accessible.

## 🧱 Tech Stack

| Layer | Tech |
|------|------|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS + Framer Motion |
| Database | Supabase (PostgreSQL) via Prisma ORM |
| Auth | NextAuth (Auth.js) — Google + Credentials |
| Payments | Razorpay |
| Image storage | Supabase Storage |
| Hosting | Vercel |

---

## 🚀 Quick Start (local)

```bash
# 1. Install dependencies
npm install

# 2. Create your env file
cp .env.example .env      # then fill in the values (see below)

# 3. Push the schema to your database & generate the client
npm run db:push

# 4. Seed services, gallery & the admin account
npm run db:seed

# 5. Run the dev server
npm run dev
```

Open http://localhost:3000.

---

## 🔑 Environment Variables

Copy `.env.example` → `.env` and fill these in. **All of these must also be added in Vercel → Project → Settings → Environment Variables before deploying.**

### Database — Supabase Postgres
| Variable | Required | Description |
|----------|:--:|-------------|
| `DATABASE_URL` | ✅ | Pooled connection string (port **6543**, `?pgbouncer=true&connection_limit=1`). Used by the app at runtime. |
| `DIRECT_URL` | ✅ | Direct connection string (port **5432**). Used by Prisma for `db push` / migrations. |

> Get both from **Supabase → Project Settings → Database → Connection string**. Use the **Transaction** pooler URL for `DATABASE_URL` and the **Session/Direct** URL for `DIRECT_URL`.

### Supabase Storage (admin image uploads)
| Variable | Required | Description |
|----------|:--:|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | `https://YOUR-PROJECT.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | **Secret** service-role key (server only — never exposed to browser) |
| `SUPABASE_STORAGE_BUCKET` | ✅ | Bucket name, e.g. `mag-images` (create it in Storage and mark **Public**) |

> Image upload is optional — without it, the admin can still add images **by URL**. To enable uploads, create a **public** bucket named `mag-images` in Supabase Storage.

### NextAuth
| Variable | Required | Description |
|----------|:--:|-------------|
| `NEXTAUTH_URL` | ✅ | `http://localhost:3000` locally; your full deployed URL in production (e.g. `https://magsportsarena.vercel.app`) |
| `NEXTAUTH_SECRET` | ✅ | Random secret. Generate with `openssl rand -base64 32` |

### Google OAuth (optional — enables "Continue with Google")
| Variable | Required | Description |
|----------|:--:|-------------|
| `GOOGLE_CLIENT_ID` | ⬜ | From Google Cloud Console → Credentials → OAuth client (Web) |
| `GOOGLE_CLIENT_SECRET` | ⬜ | OAuth client secret |

> Authorized redirect URI: `<NEXTAUTH_URL>/api/auth/callback/google`. If these are omitted, the Google button is automatically hidden and email/password still works.

### Razorpay (payments)
| Variable | Required | Description |
|----------|:--:|-------------|
| `RAZORPAY_KEY_ID` | ✅* | From Razorpay Dashboard → Settings → API Keys |
| `RAZORPAY_KEY_SECRET` | ✅* | Razorpay secret key |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | ✅* | Same value as `RAZORPAY_KEY_ID` (exposed to the checkout widget) |

> *If Razorpay keys are absent, bookings are confirmed instantly without payment (handy for testing). Add real keys before going live.

### Admin bootstrap
| Variable | Required | Description |
|----------|:--:|-------------|
| `ADMIN_EMAIL` | ✅ | This email is promoted to **ADMIN** by the seed (default: `magsportsarena.booking@gmail.com`) |
| `ADMIN_PASSWORD` | ✅ | Initial admin password (used by the seed to create the login) |

---

## ☁️ Deploying to Vercel

1. **Push this repo to GitHub** (or GitLab/Bitbucket).
2. **Create the Supabase project** → copy the two connection strings + the three Supabase keys. Create a public Storage bucket `mag-images`.
3. **Import the repo into Vercel** (New Project → select repo). Framework preset auto-detects **Next.js**.
4. **Add every environment variable** from the tables above in Vercel → Settings → Environment Variables (Production + Preview).
   - Set `NEXTAUTH_URL` to your Vercel URL.
   - Add `<your-vercel-url>/api/auth/callback/google` to Google OAuth authorized redirect URIs.
5. **Initialise the database once.** From your machine (with the same `.env`):
   ```bash
   npm run db:push
   npm run db:seed
   ```
   (Or run them via a one-off Vercel build/CLI.) The build command already runs `prisma generate`.
6. **Deploy.** Done. ✅

> **Build command** is `prisma generate && next build` (set in `package.json`). No extra Vercel config needed.

### First admin login
After seeding, sign in at `/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`, then visit `/admin`.

---

## 🧩 Project Structure

```
prisma/
  schema.prisma        # User, Service, Booking, GalleryImage, Setting
  seed.ts              # services, gallery, admin user
src/
  app/
    page.tsx           # Home
    about/  contact/   # static pages
    book/              # 4-step booking wizard
    booking/success/   # confirmation
    login/ register/   # auth
    dashboard/         # user's bookings
    admin/             # CRM (overview, bookings, gallery)
    api/               # auth, register, availability, bookings,
                       # razorpay/verify, admin/{bookings,gallery,upload}
  components/          # UI + booking + admin + home components
  lib/                 # prisma, auth, razorpay, supabase, slots, config…
```

## 🛠️ Useful Scripts

| Script | What it does |
|--------|--------------|
| `npm run dev` | Start the dev server |
| `npm run build` | `prisma generate` + production build |
| `npm run db:push` | Push Prisma schema to the database |
| `npm run db:seed` | Seed services, gallery & admin |
| `npm run db:studio` | Open Prisma Studio (DB GUI) |

## 📝 Notes

- **Slot capacity** is configurable in `src/lib/config.ts` (`SLOT_CAPACITY`, default 2 grounds). Availability and "slots left" are computed live from confirmed/pending bookings.
- **Services & prices** are seeded (Football/Cricket, with/without lights). Edit `prisma/seed.ts` or the DB to change them.
- **Reviews** are curated in `src/lib/reviews.ts`, styled to mirror the Google profile. To wire live Google reviews later, add the Google Places API and replace that source.
- Razorpay amounts are charged in **INR paise** server-side; signatures are verified with a timing-safe HMAC check.

---

Built for the love of the game. ⚽🏏
