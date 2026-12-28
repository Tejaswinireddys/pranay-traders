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

## Photos

Put a new photo in `client/src/assets/`, add its name to `script/photos.py`, and run `python3 script/photos.py` (needs Pillow). It writes the web-sized copies and the blurred previews that show while a photo loads. Use them through the `Photo` component.

## Page titles and static hosting

`shared/pages.ts` holds each page's title and description. The build writes one HTML file per page from it, plus a `404.html`. Add new pages there as well as in `client/src/App.tsx`.

Vercel serves the static files plus one function, `api/inquiries.ts`, which saves quote requests to a Google Sheet. The Express server, its other `/api` routes and the database are not deployed there. `vercel.json` therefore builds with `VITE_HAS_API=false`, which makes the gallery and updates pages use their built-in content. The admin panel needs the Express server.

### Cloudflare

`wrangler.jsonc` deploys the same site to Cloudflare Workers. `worker/index.ts` runs `api/inquiries.ts` for the form, and answers Range requests for the videos, which iPhones need. Connect the repository under Workers & Pages with the deploy command `npx wrangler@4.177.0 deploy`, and leave the build command empty because `wrangler.jsonc` runs the build. Set `INQUIRY_SCRIPT_URL` and `INQUIRY_SCRIPT_SECRET` as secrets on the Worker. `client/public/_headers` holds the caching rules and keeps `workers.dev` addresses out of search results.

## Quote requests

The form posts to `api/inquiries.ts`, which passes each request to the Apps Script inside the enquiries Google Sheet. The script (`google/enquiries.gs`) saves a row, then emails `pranaytradersap@gmail.com`. If the email fails, the row stays and its "Emailed" column says so. If the row can't be saved, the form tells the buyer that nothing was sent and offers WhatsApp and email.

Buyers who give an email get a short confirmation, at most one a day per address. The sheet's "Auto-reply" column records whether it went out, and without that column no confirmations are sent. When 50 or fewer of the day's emails are left, the confirmations stop so that enquiry emails to the trade desk keep going.

Setup, signed in to Google as the account that should own the sheet:

1. Create a sheet, open Extensions > Apps Script, and replace the sample code with `google/enquiries.gs`.
2. Run `setup` once and approve access. The execution log prints the secret.
3. Deploy > New deployment > Web app, with "Execute as: Me" and "Who has access: Anyone".
4. In Vercel or Cloudflare, set `INQUIRY_SCRIPT_URL` (the web app URL ending in `/exec`) and `INQUIRY_SCRIPT_SECRET`, then redeploy.

A new row also gets "New" under "Status" and "Website" under "Source", if the sheet has those columns. Later repeats never change them.

The "Something else" tab of the form sends messages that are not quote requests. Their "Order type" is the topic (Question, Existing order, Supplier or service offer, Job, Something else) and the product, quantity and destination stay blank.

Do not rename the "Enquiries" tab or move its columns. Extra columns to the right are fine. To replace the secret, delete `SECRET` under Project Settings > Script Properties, run `setup` again, and update the host.

## Admin Access

Set `ADMIN_PASSWORD` before starting the server. Login is disabled when that variable is unset. Do not commit the password. See `.env.example`.

## Contact

- **Phone / WhatsApp:** +91 99486 82259
- **Email:** contact@pranaytraders.com (Cloudflare Email Routing forwards it to pranaytradersap@gmail.com)
- **Location:** Andhra Pradesh, India
- **LinkedIn / Instagram:** set `VITE_LINKEDIN_URL` and `VITE_INSTAGRAM_URL` (see `.env.example`). Icons stay hidden until those are set.
