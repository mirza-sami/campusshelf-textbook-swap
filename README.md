# CampusShelf — Textbook & Study Material Swap

A full-stack Next.js (App Router) web application for COMSATS University Islamabad students to browse, shortlist, and request peer-to-peer swaps for university textbooks and study material bundles.

- **Student:** Muhammad Sami | `SP24-BCS-071`
- **Course:** CSC337 Advanced Web Technologies (COMSATS University Islamabad)

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, Cache Components & Partial Prefetching)
- **UI & Styling:** React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.3`, `lucide-react`
- **Validation:** Zod `4.6.7` (`.strict()` schemas on mutation API routes)
- **Data Storage:** Local JSON catalogue (`data/books.json`, 8 listings) + in-memory store for swap requests (`lib/requestsStore.ts`) and rate limiting (`lib/rateLimit.ts`)

## Features

### Phase 1 — Core Application
- **Shared Layout:** Persistent academic slate/indigo header (`Home`, `Browse Books`, `Request Swap`, `Books API`), responsive content area, and footer showing `Muhammad Sami | SP24-BCS-071` on every page.
- **Home Page (`/`):** Server Component displaying hero section, server-computed catalogue counts (total listings, available books, departments), 3 featured listings, and a non-secret server configuration badge (`Server Config: Active` / `Missing`) evaluated at request time via `connection()` and `Boolean(process.env.SWAP_MOD_SECRET)`.
- **Books Catalogue (`/books`):** Server Component loading `data/books.json` through `lib/books.ts` and passing sanitized `PublicBookDTO[]` (stripping server-only `ownerEmail` and `internalNote`) to the interactive `BookCatalogClient` (`"use client"` search, department filter, availability filter, match count, and shortlist toggle/counter).
- **Dynamic Book Detail (`/books/[id]`):** Pre-renders all 8 listings with `generateStaticParams()`, renders safe `PublicBookDTO` fields, calls `notFound()` for unknown IDs, and links available books to `/request?bookId=<id>`.
- **Swap Request Page (`/request`):** Interactive `"use client"` form submitting JSON payloads to `POST /api/requests` and showing either the saved response or error feedback.
- **Custom 404 (`app/not-found.tsx`):** Clean not-found UI with links back to `/` and `/books`.

### Phase 2 — Security Hardening
1. **Security Headers & CSP (`next.config.ts`):** Disabled `X-Powered-By` (`poweredByHeader: false`) and added response headers on `/(.*)`:
   - `Content-Security-Policy` (`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none';`)
   - `X-Frame-Options: DENY`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
2. **Strict Schema Validation (`app/api/requests/route.ts`):** Validates `POST /api/requests` using a `.strict()` Zod v4 schema (`bookId` must exist in `data/books.json`, `requesterName` 2–80 chars, `regNo` matching COMSATS format `/^(FA|SP)\d{2}-[A-Z]{2,4}-\d{3}$/i` normalized to uppercase, valid `email`, `message` 5–300 chars). Returns HTTP `400` with `fieldErrors` / `formErrors` on malformed JSON, invalid values, or unexpected extra keys.
3. **Defense-in-Depth Route Handler Auth (`app/api/admin/approve/route.ts`):** Verifies `x-mod-token` inside the Route Handler against `process.env.SWAP_MOD_SECRET` using SHA-256 digests and `crypto.timingSafeEqual`. Returns HTTP `500` if unconfigured, `401` if missing, `403` if invalid, `400` on invalid/extra JSON fields via Zod `.strict()`, and `200` on authorized valid requests.
4. **Sliding-Window Rate Limiting (`lib/rateLimit.ts` + `app/api/requests/route.ts`):** Limits `POST /api/requests` to **5 requests per 60 seconds** per client IP (`x-forwarded-for`, `x-real-ip`, or `"local"`). Returns HTTP `429 Too Many Requests` with `Retry-After`, `X-RateLimit-Limit`, and `X-RateLimit-Remaining` headers when exceeded.

> **Note:** On serverless platforms like Vercel, in-memory stores (`lib/requestsStore.ts` and `lib/rateLimit.ts`) are scoped per warm instance and reset on cold starts. For multi-instance production persistence, replace them with a shared database and Redis/KV store.

## Folder Structure

```text
campusshelf-textbook-swap/
├── app/
│   ├── layout.tsx                  # Root layout (Header, main, Footer)
│   ├── globals.css                 # Tailwind CSS theme styles
│   ├── page.tsx                    # Home page (Server Component + Suspense env badge)
│   ├── not-found.tsx               # Custom 404 page
│   ├── books/
│   │   ├── page.tsx                # Catalogue Server Component
│   │   └── [id]/page.tsx           # Dynamic textbook detail route
│   ├── request/page.tsx            # Swap request page
│   └── api/
│       ├── books/route.ts          # GET /api/books
│       ├── requests/route.ts       # GET & POST /api/requests
│       └── admin/approve/route.ts  # POST /api/admin/approve
├── components/
│   ├── Header.tsx                  # Top navigation bar
│   ├── Footer.tsx                  # Persistent student identity footer
│   ├── BookCatalogClient.tsx       # Client-side search, filters & shortlist
│   └── SwapRequestForm.tsx         # Client-side swap request form
├── data/
│   └── books.json                  # 8 university textbooks & study bundles
├── lib/
│   ├── books.ts                    # Data access + PublicBookDTO field stripper
│   ├── requestsStore.ts            # In-memory swap request store
│   └── rateLimit.ts                # Sliding-window IP rate limiter
├── next.config.ts                  # Security headers, CSP & Next.js config
├── .env.example                    # Safe environment variable template
└── .env.local                      # Local server-only env vars (git-ignored)
```

## API Reference

| Method & Route | Description | Auth / Protections |
| --- | --- | --- |
| `GET /api/books` | Returns `{ count, serverConfigLoaded, environmentLabel, books }` using safe `PublicBookDTO[]`. | Strips `ownerEmail` & `internalNote`; dynamic runtime env check (`connection()`). |
| `GET /api/requests` | Returns swap requests stored in memory. | No external database required. |
| `POST /api/requests` | Creates a new swap request (`201`). | Rate-limited (`5 / 60s`, `429` + `Retry-After`) and validated with Zod `.strict()` (`400`). |
| `POST /api/admin/approve` | Approves a swap request (`{ requestId }`). | Requires `x-mod-token` matching `SWAP_MOD_SECRET` (`401` / `403` / `500`) + Zod `.strict()` (`400`). |

## Environment Variables

Copy `.env.example` to `.env.local` for local development (never commit `.env.local` and never prefix secrets with `NEXT_PUBLIC_`):

| Variable | Required | Description |
| --- | --- | --- |
| `SWAP_MOD_SECRET` | Yes | Server-only moderator token verified in `POST /api/admin/approve` and checked as a boolean in `/` and `GET /api/books`. |
| `CAMPUS_ENV_LABEL` | No | Optional non-secret environment label returned by `GET /api/books` (defaults to `local-dev`). |

## Getting Started

```bash
npm install
cp .env.example .env.local
# Set SWAP_MOD_SECRET in .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

```bash
npm run dev     # Start local development server
npm run lint    # Run ESLint checks
npm run build   # Build production bundle & type-check
npm run start   # Serve production build locally
```

## Quick Security Verification

With `npm run start` running locally (replace `http://localhost:3000` with your Vercel URL for production checks, and use `curl.exe` in Windows PowerShell):

```bash
# Check security headers and absence of X-Powered-By
curl -i http://localhost:3000/

# Reject invalid payload & unknown keys (expect 400)
curl -i -X POST http://localhost:3000/api/requests \
  -H "Content-Type: application/json" \
  -d '{"bookId":"invalid-book","requesterName":"A","regNo":"BAD","email":"not-email","message":"hi","isAdmin":true}'

# Reject missing / invalid moderator token (expect 401 / 403)
curl -i -X POST http://localhost:3000/api/admin/approve \
  -H "Content-Type: application/json" \
  -d '{"requestId":"REQ-1"}'
curl -i -X POST http://localhost:3000/api/admin/approve \
  -H "Content-Type: application/json" \
  -H "x-mod-token: wrong-secret" \
  -d '{"requestId":"REQ-1"}'

# Approve with valid token (expect 200)
curl -i -X POST http://localhost:3000/api/admin/approve \
  -H "Content-Type: application/json" \
  -H "x-mod-token: <YOUR_SWAP_MOD_SECRET>" \
  -d '{"requestId":"REQ-1"}'
```

## Deploying on Vercel

1. Push your repository to GitHub and import it in the Vercel Dashboard.
2. Add `SWAP_MOD_SECRET` (server-only) and optionally `CAMPUS_ENV_LABEL=production-vercel` under **Project Settings → Environment Variables**.
3. Deploy and verify `Server Config: Active` on `/` and `serverConfigLoaded: true` on `/api/books`.
