# Cinder — premium digital products

A Next.js storefront for selling ebooks and digital products. Obsidian `#050505` /
Bone `#E1E0CC`, video-led hero, 3D book stage, and a Razorpay checkout landing page
you control. Prices in INR (₹).

---

## Stack

- Next.js 14 App Router · TypeScript (strict) · Tailwind CSS
- Framer Motion (site sections) · GSAP (product hero stage)
- InsForge (catalog + orders + private storage) via `@insforge/sdk`
- Razorpay Orders API + Checkout.js (UPI, Cards, Netbanking, Wallets)

## Setup

```bash
npm install
cp .env.example .env.local   # fill in Razorpay + InsForge keys
npm run dev                  # http://localhost:3000
```

Verification gates:

```bash
npm run typecheck    # tsc --noEmit
npm run lint         # next lint
npm run build        # production build
```

### Environment

See `.env.example`. Secrets (`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`,
`INSFORGE_SERVICE_KEY`) are read only in server modules under `lib/server/*` and
`app/api/*`.

Without keys the site still runs in **developer mode**:

- Catalog falls back to `lib/catalog.seed.json` (6 products, 3 editions, 3 license
  tiers and chapters each) when InsForge is not configured.
- Orders are stored in-process, and the checkout page offers a simulated payment
  that exercise the full verify → success → download flow. No money moves.

## Data model (InsForge)

`insforge/schema.sql` contains the full schema and RLS rules. Six tables:

| Table | Purpose |
| --- | --- |
| `products` | name, slug, description, format, cover colours, `price_inr`, `file_path`, active flag |
| `product_editions` | edition variants: swatch, tint, cover colours, optional cover image, unavailable tiers |
| `product_licenses` | license tiers with authoritative `price_inr`, rating, reviews |
| `product_chapters` | table of contents shown in the hero gallery |
| `orders` | server-only; Razorpay ids, status, amount in paise, `download_token` |
| `catalog_settings` | `storage_bucket` name for deliverables (default `product-files`) |

RLS: the four catalog tables allow `SELECT` to anon only where `is_active = true`;
no public writes. `orders` and `catalog_settings` deny all anon access — only API
routes using `INSFORGE_SERVICE_KEY` read/write them.

Everything a shop owner edits (name, price in ₹, editions, licenses, chapters,
download file path) lives in InsForge — no code changes needed.

## Payment flow

1. `DigitalProductHero` — **BUY NOW · ₹499** → `POST /api/payment/create-order`
   `{ productId, editionName, licenseLabel }`.
2. The route reads the price from the license row (never trusts the client),
   creates a Razorpay order, inserts an `orders` row, and returns
   `checkoutUrl: /checkout/<razorpay_order_id>`.
3. `/checkout/[orderId]` — two-column payment landing page: order summary (3D
   cover, edition + license pills, price breakdown) and the payment card (name,
   email, phone → Razorpay Checkout).
4. `POST /api/payment/verify` — HMAC SHA256 signature check, marks the order
   `paid`, returns `downloadToken` + redirect to `/checkout/success`.
5. `POST /api/payment/webhook` — `payment.captured` / `order.paid` idempotently
   mark the order paid (verify `x-razorpay-signature` with the webhook secret).
6. `/checkout/success` — shows the order, then **Download** →
   `GET /api/download/[token]` → 302 to a 10-minute InsForge signed URL for the
   private file, or a placeholder PDF receipt in developer mode.

## Routes

| Route | What it is |
| --- | --- |
| `/` | PrismaHero → ScrollGradientReveal → Marquee → ProductGrid → TrustStrip → Spotlight → HowItWorks → FAQ → CTA |
| `/product/[slug]` | `DigitalProductHero` (GSAP 3D book stage), inside list, chapters, related |
| `/checkout/[orderId]` | Payment landing page |
| `/checkout/success` | Payment confirmation + download |
| `POST /api/payment/create-order` | Creates Razorpay order + order row |
| `GET /api/payment/order/[orderId]` | Safe order summary |
| `POST /api/payment/verify` | Signature verification, marks paid |
| `POST /api/payment/webhook` | Razorpay webhook |
| `GET /api/download/[token]` | Signed download or placeholder PDF |
| `POST /api/chat` | Store assistant — dahl → Groq → NVIDIA NIM fallback |

## Store assistant

`POST /api/chat` takes `{ sessionId, message }` and returns `{ reply }`. It is a
server-side proxy to an OpenAI-compatible chat-completions endpoint, tried in
order until one answers:

| Order | Provider | Default model | Env |
| --- | --- | --- | --- |
| 1 | dahl (`inference.dahl.global/v1`) | `MiniMaxAI/MiniMax-M2.7` | `DAHL_API_KEY` |
| 2 | Groq (`api.groq.com/openai/v1`) | `openai/gpt-oss-120b` | `GROQ_API_KEY` |
| 3 | NVIDIA NIM (`integrate.api.nvidia.com/v1`) | `nvidia/nemotron-3-ultra-550b-a55b` | `NVIDIA_API_KEY` |

A provider that rate-limits (dahl free tier answers `429 model_concurrency`
when MiniMax-M2.7 is at capacity), times out (25 s) or errors is skipped and
the next one takes the turn. The response carries `X-Chat-Provider` so the
caller can see which one answered. Keys stay server-side; the system prompt is
built from the live catalog (`getProducts()`).

## Source map

| Area | Files |
| --- | --- |
| Hero | `components/ui/prisma-hero.tsx`, `components/sections/HeroReveal.tsx` (ScrollGradientReveal) |
| Product stage | `components/ui/digital-product-hero.tsx`, `components/products/BookCoverArt.tsx`, `components/products/MiniBook.tsx` |
| Products | `components/products/*` — grid, cards, procedural covers, count-up price, Buy button |
| Catalog | `lib/products.ts`, `lib/types.ts`, `lib/catalog-seed.ts`, `lib/catalog.seed.json` |
| Orders/payments | `lib/server/orders.ts`, `lib/server/razorpay.ts`, `lib/server/insforge.ts` |
| Checkout UI | `app/checkout/*`, `components/checkout/PaymentCard.tsx` |
| Catalog schema | `insforge/schema.sql` |
| Store assistant | `app/api/chat/route.ts`, `lib/chat.ts`, `components/chat/*` |

## Design rules

- Background `#050505`, cards `#0E0E0C`, text `#E1E0CC`, hairline
  `rgba(225,224,204,0.14)`.
- Sans-serif only (Inter Tight + JetBrains Mono). No serif.
- Prices always `₹` via `Intl.NumberFormat('en-IN')`.
- Book covers are procedural and read `cover_bg` / `cover_ink` from the catalog; no
  external stock imagery.
