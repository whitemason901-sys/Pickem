# Emissaries Real Estate

Marketing site for Emissaries Real Estate. Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Lucide icons.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Where things live

| To change… | Edit |
| --- | --- |
| Phone, email, address, hours, socials, license | `content/site.ts` |
| Agents (add/remove, bios, portraits) | `content/agents.ts` + `public/images/agents/` |
| Listings | `content/properties.ts` |
| Photography | `public/images/` + `content/images.ts` |
| Form fields and validation | `lib/inquiry.ts` (shared by browser and server) |
| Colours, type, motion | `app/globals.css` (`@theme` tokens) |

Agent profile pages (`/agents/[slug]`), listing pages (`/properties/[slug]`) and the sitemap are generated from the content files.

## Forms

Every form posts to `/api/inquiry`, which validates on the server and forwards the submission as JSON to `INQUIRY_WEBHOOK_URL` (a CRM webhook, Zapier/Make, Formspree, or your own email function). See `.env.example`.

**Until that variable is set, nothing is sent.** The form tells the visitor plainly that their message was not sent and gives them the phone number and email instead. It never shows a false success.

## Before launch

- [ ] Replace every placeholder in `content/site.ts`. The current values use the reserved fictional 555-01xx phone range and the `.example` domain.
- [ ] Replace the six **fictional agents** and their stock portraits in `content/agents.ts`.
- [ ] Replace the **sample listings** in `content/properties.ts`, or delete them. Samples carry a visible “Sample listing” tag, are `noindex`, and are left out of the sitemap.
- [ ] Set `INQUIRY_WEBHOOK_URL` and `NEXT_PUBLIC_SITE_URL` in your host.
- [ ] Replace stock photography with brokerage-owned photography where possible. Current images are from Unsplash (Unsplash License, free for commercial use).
- [ ] Check copy for any claims (years of experience, languages, specialties) and make them true.
- [ ] Add state-required brokerage disclosures to the footer (`components/SiteFooter.tsx`).
