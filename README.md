# Wedding Invitation SaaS (MVP)

Digital animated wedding invitations built with Next.js (App Router), Tailwind CSS, Framer Motion, and Prisma + SQLite.

## Features

- **Admin dashboard** at `/admin`: create/edit/delete invitations, upload photos & MP3, manage event timeline, view RSVPs with headcount summary.
- **Guest view** at `/invite/[slug]`: animated sealed-envelope intro (tap wax seal to break it), background music with mute toggle, live countdown, photo gallery, event timeline, venue + Google Maps link, RSVP form.
- **Personalized links**: `/invite/[slug]?guest=John+Doe` shows "Dear John Doe".
- **Dynamic Open Graph tags** per invitation for WhatsApp/social previews.
- **3 themes**: Classic Gold, Floral Pastel, Minimal Dark (CSS-variable driven).

## Getting started

```bash
npm install
npx prisma db push
npm run db:seed   # optional demo invitation: /invite/aisha-ruwan-2027
npm run dev
```

- Admin: http://localhost:3000/admin
- Demo invite: http://localhost:3000/invite/aisha-ruwan-2027?guest=Jane

## Going to production / Supabase

The DB layer is a single Prisma schema (`prisma/schema.prisma`). To switch to Supabase Postgres:

1. Change `provider = "sqlite"` to `provider = "postgresql"`.
2. Set `DATABASE_URL` in `.env` to your Supabase connection string.
3. Run `npx prisma db push`.

File uploads currently write to `public/uploads/` — for production, swap the `/api/upload` route for Supabase Storage or S3.

## Project structure

```
src/
  app/
    admin/                  # dashboard (list, new, [id] edit + RSVP panel)
    invite/[slug]/          # guest invitation (page + EnvelopeIntro, Countdown, Reveal, RsvpForm)
    api/
      invitations/          # CRUD
      rsvps/                # RSVP list/create
      upload/               # file uploads → public/uploads
  lib/
    prisma.ts               # Prisma client singleton
    themes.ts               # theme definitions (CSS vars)
    utils.ts                # slugify, date formatting
prisma/
  schema.prisma             # Invitation, GalleryPhoto, TimelineEvent, Rsvp
  seed.ts                   # demo data
```
