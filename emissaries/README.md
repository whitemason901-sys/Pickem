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
| Agents | `content/agents.ts` |
| Form fields and validation | `lib/inquiry.ts` (shared by browser and server) |
| Colours, type, motion | `app/globals.css` (`@theme` tokens) |

The site is currently type and colour only, with no photography.

**Type:** Funnel Display (headlines, labels) and Funnel Sans (body), from Google Fonts via `next/font`.

**Logo:** the script wordmark is a vector traced from the supplied artwork (`components/wordmark.ts`), coloured with `currentColor`. A standalone copy in the site blue is at `public/emissaries-wordmark.svg`.

## Forms

Every form posts to `/api/inquiry`, which validates on the server and forwards the submission as JSON to `INQUIRY_WEBHOOK_URL` (a CRM webhook, Zapier/Make, Formspree, or your own email function). See `.env.example`.

**Until that variable is set, nothing is sent.** The form tells the visitor plainly that their message was not sent and gives them the phone number and email instead. It never shows a false success.

## Before launch

- [ ] Replace every placeholder in `content/site.ts`. The current values use the reserved fictional 555-01xx phone range and the `.example` domain.
- [ ] Replace the six **fictional agents** in `content/agents.ts`.
- [ ] Set `INQUIRY_WEBHOOK_URL` and `NEXT_PUBLIC_SITE_URL` in your host.
- [ ] Check copy for any claims and make them true.
- [ ] Add state-required brokerage disclosures to the footer (`components/SiteFooter.tsx`).
