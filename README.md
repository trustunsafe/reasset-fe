# ReAsset website

Bank auction properties across Delhi NCR, synced from BAANKNET, with enquiry capture and a team dashboard.

**Stack:** Next.js 16 (App Router, Cache Components), Tailwind CSS 4, PostgreSQL + Drizzle, Auth.js, ZeptoMail, Cloudflare Turnstile. Same base as the CapitAspire site.

## Run locally

```bash
pnpm install
cp .env.example .env.local      # DATABASE_URL and AUTH_SECRET at minimum
pnpm db:push                    # create tables
pnpm sync                       # pull NCR listings from BAANKNET (takes a few minutes)
pnpm admin:add you@reasset.co "Your Name" admin   # prints a temporary password
pnpm dev
```

`pnpm test` checks the price formatting, NCR region mapping and the BAANKNET mapper.

## Listings: where they come from

- `src/lib/baanknet.ts` calls BAANKNET's public property search (`/api/v1/property/detail/property-filter`), the same endpoint its own listing page uses. No login; robots.txt allows crawling.
- `src/lib/sync.ts` pages through Delhi, Haryana and UP (about 120 requests, one at a time with pauses), keeps NCR districts (`src/lib/ncr.ts`), and upserts into `properties`. Listings missing from a complete pass of their state are marked inactive (sold or withdrawn) and drop off the site.
- **Not stored:** borrower, guarantor and bank-officer names, addresses and phone numbers.
- Photos are loaded straight from BAANKNET's CDN. Every listing links back to its BAANKNET page and sale notice.
- **Manual for now:** run `pnpm sync` (with the production `DATABASE_URL` exported) whenever you want fresh listings. A full pass takes about 1.5 minutes. Each run is logged in `sync_runs` and shown on `/admin/properties`. Public pages pick up the new data within an hour.
- If BAANKNET changes its API, the sync fails loudly (it prints and logs the error) and the site keeps showing the last good data.

## Where things live

| What | Where |
|---|---|
| Colors, fonts, radii | `src/app/globals.css` (`@theme`) |
| Logo (client PNG exports) | `src/assets/logo-navy.png`, `logo-reversed.png` (used by `src/components/logo.tsx` and the share image); favicon `src/app/icon.svg` |
| Email / OG colors | `src/lib/brand.ts` |
| NCR regions and districts | `src/lib/ncr.ts` |
| Public queries (cached, tag `properties`) | `src/lib/queries.ts` |
| Enquiry form submission | `src/lib/actions.ts` |
| Admin | `src/app/admin/` |

## Pages

`/` · `/properties` (filters: area, type, budget, bank, locality/pincode, upcoming only, sort) · `/properties/[id]` · `/how-it-works` · `/about` · `/contact` · `/privacy` · `/admin`

## Admin

- `/admin`: enquiries (from property pages and the contact page) with status: new, contacted, site visit, bidding, closed.
- `/admin/properties`: every synced listing, last sync status, and Hide/Show (hidden stays hidden across syncs).
- Sign-in as on CapitAspire: `pnpm admin:add` (rerun to reset a password). `admin` can delete enquiries; `agent` cannot.

## Deploy (Vercel)

1. Set the variables from `.env.example`.
2. `pnpm db:push` against the production database, then `pnpm sync` from your machine to load the listings.
3. `pnpm admin:add` for the team.

## Still to do

- Privacy policy is a draft (`src/app/(site)/privacy/page.tsx`); needs the client's text and a grievance officer.
- Phone number and office address for the contact page.
- Domain (`reasset.co` assumed from the coming-soon page).
