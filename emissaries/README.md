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
| Phone, email, address, hours, socials, license, service area | `content/site.ts` |
| Agents | `content/agents.ts` |
| Form fields and validation | `lib/inquiry.ts` (shared by browser and server) |
| Colours, type, motion | `app/globals.css` (`@theme` tokens) |

The site is currently type and colour only, with no photography.

**Type:** Funnel Display (headlines, labels) and Funnel Sans (body), from Google Fonts via `next/font`.

**Logo:** the script wordmark is a vector traced from the supplied artwork (`components/wordmark.ts`), coloured with `currentColor`. A standalone copy in the site blue is at `public/emissaries-wordmark.svg`.

## Forms

Every form posts to `/api/inquiry`, which validates on the server and forwards the submission as JSON to `INQUIRY_WEBHOOK_URL` (a CRM webhook, Zapier/Make, Formspree, or your own email function). See `.env.example`.

**Until that variable is set, nothing is sent.** The form tells the visitor plainly that their message was not sent and gives them the phone number and email instead. It never shows a false success.

## Placeholders

Unconfirmed business details are `null` in `content/site.ts` and `content/agents.ts`. Wherever the site needs one, it shows a dashed, bracketed **[Placeholder: …]** instead of an invented value (`components/Placeholder.tsx`). Setting the value in the content file replaces every placeholder for it at once. Structured data (`app/layout.tsx`) includes contact details only once they are set.

## Before launch

- [ ] Fill in `content/site.ts`: phone, email, office address (or leave none), hours, social profiles, brokerage license line.
- [ ] Fill in each agent's official title and a short, factual bio in `content/agents.ts`.
- [ ] Set `INQUIRY_WEBHOOK_URL` and `NEXT_PUBLIC_SITE_URL` in your host.
- [ ] Review the buyer price ranges and other form options in `lib/inquiry.ts` for the Utah County market.
- [ ] Confirm the footer meets Utah's advertising rules for brokerages (`components/SiteFooter.tsx`).
- [ ] Search the built site for "Placeholder" and confirm none remain.
