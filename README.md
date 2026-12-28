# Pranay Traders — Wood Charcoal Trading Website

A modern, mobile-friendly business website for **Pranay Traders**, a wood charcoal trading company based in Andhra Pradesh, India. Built for wholesalers, retailers, hotels, restaurants, BBQ users, industrial buyers and bulk customers.

## Features

- **Home, About, Products, Gallery, Updates, Contact** pages
- **Owner admin panel** (`/admin`) with password login
  - Create posts with photo uploads (stock updates, new arrivals, delivery photos, announcements)
  - Manage gallery photos
  - View customer inquiries submitted from the contact form
- **Product inquiry form** + **WhatsApp** quick inquiry button
- **Social links** (LinkedIn, Instagram) and Google Maps location
- **Scroll-driven homepage**: live ember hero, scroll-to-pour yard clip, and photos that burn into the next step (`client/src/components/motion`). Falls back to still images and a normal video player under reduced motion or without WebGL
- SEO-optimized metadata, dark/light theme, fast-loading optimized images

## Tech Stack

- **Frontend:** React + Vite + Tailwind CSS + shadcn/ui + wouter (path routing)
- **Backend:** Express + SQLite (better-sqlite3) + Drizzle ORM
- **Data model:** posts, gallery items, inquiries (see `shared/schema.ts`)

## Getting Started

```bash
npm install
npm run dev        # starts Express + Vite on port 5000
```

Create the database tables on first run:

```bash
npx drizzle-kit push
```

## Build

```bash
npm run build
NODE_ENV=production node dist/index.cjs
```

## Yard clip frames

The scroll-to-pour section plays `client/public/media/sack/*.webp`. After replacing the clip, export the frames again and update `FRAME_COUNT` in `SackPour.tsx`:

```bash
cd client/public/media
ffmpeg -i charcoal-inspection-clip.mp4 -vf "fps=6,scale=478:850" -c:v libwebp -quality 62 sack/%03d.webp
```

## Page titles and static hosting

`shared/pages.ts` holds each page's title and description. The build writes one HTML file per page from it, plus a `404.html`. Add new pages there as well as in `client/src/App.tsx`.

Vercel serves the static files plus one function, `api/inquiries.ts`, which emails quote requests. The Express server, its other `/api` routes and the database are not deployed there. `vercel.json` therefore builds with `VITE_HAS_API=false`, which makes the gallery and updates pages use their built-in content. The admin panel needs the Express server.

## Quote request emails

The function sends each request to `pranaytradersap@gmail.com` through that Gmail account. In Vercel, set `SMTP_PASSWORD` to a Google app password for the account (it needs 2-Step Verification), then redeploy. Until it is set, the form tells buyers that nothing was sent and offers WhatsApp and email. `SMTP_USER`, `SMTP_HOST` and `SMTP_PORT` are optional, for moving to another mail provider.

## Admin Access

Set `ADMIN_PASSWORD` before starting the server. Login is disabled when that variable is unset. Do not commit the password. See `.env.example`.

## Contact

- **Phone / WhatsApp:** +91 99486 82259
- **Email:** pranaytradersap@gmail.com
- **Location:** Andhra Pradesh, India
- **LinkedIn / Instagram:** set `VITE_LINKEDIN_URL` and `VITE_INSTAGRAM_URL` (see `.env.example`). Icons stay hidden until those are set.
