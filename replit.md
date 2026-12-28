# VISTORA SANITARYWARE — Premium Home Solutions

## Project Overview

A premium Next.js 15 e-commerce/showcase website for VISTORA SANITARYWARE, a Bangladesh-based luxury sanitaryware, bathware, kitchenware, and tile brand. Features full-page sections with scroll animations, 3D card effects, parallax hero, and a complete admin dashboard for CRUD management.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v3 + custom CSS animations
- **Database:** MongoDB Atlas (via Mongoose)
- **Image Storage:** Cloudinary
- **Auth:** JWT via `jose` (cookie-based, `auth_token`)
- **Animations:** Framer Motion + custom CSS (reveal, float, pulse-glow, marquee)

## Running the App

```bash
npm run dev    # Dev server on port 5000
npm run build  # Production build
npm run start  # Production server on port 5000
```

## Project Structure

```
app/
  page.tsx              ← Home page (all sections composed here)
  layout.tsx            ← Root layout (Inter font, metadata)
  globals.css           ← Global styles, animations, design tokens
  admin/
    page.tsx            ← Full admin dashboard (CRUD for products/categories/hero)
    layout.tsx          ← Admin layout
  api/
    admin/
      products/         ← Products CRUD API
      categories/       ← Categories CRUD API
      hero/             ← Hero slides CRUD API
      upload/           ← Cloudinary image upload
    dashboard/          ← Dashboard stats API
components/
  Navbar.tsx            ← Sticky nav with search, mobile menu, scroll glass effect
  HeroSection.tsx       ← Full-screen slider with parallax + Framer Motion
  MarqueeSection.tsx    ← Infinite scrolling brand ticker
  CategoriesSection.tsx ← 3D card category grid
  ProductsSection.tsx   ← Product grid with 3D tilt cards
  StatsSection.tsx      ← Animated counter stats section
  AboutSection.tsx      ← About section with floating accent card
  ServicesSection.tsx   ← Services grid with hover effects
  Footer.tsx            ← Full footer with newsletter, links, socials
  Card3D.tsx            ← 3D perspective tilt card component
  ScrollReveal.tsx      ← IntersectionObserver scroll animation runner
  CursorEffect.tsx      ← Custom cursor dot + trailing ring
lib/
  db.ts                 ← Mongoose connection singleton
  models/
    Product.ts          ← Product model
    Category.ts         ← Category model
    HeroSlide.ts        ← Hero slide model
middleware.ts           ← JWT auth middleware (public: /, /admin, /api/admin/*)
```

## Pages

| Route | Description |
|---|---|
| `/` | Full home page with all sections |
| `/admin` | Admin dashboard — no auth required |

## Admin Dashboard (`/admin`)

A dark-themed SPA-style admin panel with:
- **Dashboard overview** — stats cards for products, categories, hero slides
- **Products** — full CRUD with image upload, featured/new arrival/stock toggles
- **Categories** — full CRUD with image upload, slug auto-generation, active toggle
- **Hero Slides** — full CRUD with image upload, order, active toggle

Images are uploaded to Cloudinary via `/api/admin/upload`.

## Animation System

Scroll animations use CSS classes + IntersectionObserver (`ScrollReveal` component):
- `.reveal` — fade up (default)
- `.reveal.from-left` — slide from left
- `.reveal.from-right` — slide from right
- `.reveal.from-up` — slide from above
- `.reveal.scale-in` — scale up
- `.reveal.delay-{100..600}` — staggered delays

3D effects use `Card3D` component with `perspective()` + `rotateX/Y` on mousemove.

## Environment Variables

All configured in `.env.local` and Replit shared env:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `NEXTAUTH_SECRET` | JWT signing secret |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `REDIS_URL` | Redis cache (optional) |
| `GOOGLE_CLIENT_ID/SECRET` | Google OAuth (for future auth) |
| `EMAIL_FROM` | Nodemailer sender email |
| `POLYGON_RPC_URL` | Polygon blockchain RPC |

## Key Notes

- **Admin is public** — no login required for `/admin` or `/api/admin/*` (see `middleware.ts`)
- **Placeholder data** — all sections fall back to hardcoded placeholder data when MongoDB is empty
- **App Router only** — never use `pages/` directory
- **Tailwind for all styling** — no CSS modules

## User Preferences

- Keep code clean and minimal — no unnecessary boilerplate.
- Use TypeScript strictly.
- Use Tailwind CSS for all styling — no separate CSS modules unless required.
- Follow Next.js App Router conventions at all times.
