# Kaapidu காப்பீடு — Insurance Comparison Platform

A full-stack insurance comparison website (inspired by the PolicyBazaar concept, with original name, branding and fictional insurers). Compare **73 plans across term life, health, investment, car, bike, travel, home, pet, cyber and business** insurance, get instant personalised quotes in ₹ computed on the server, compare up to 3 plans side by side, and request an advisor callback. A rich multi-page site: product catalogue, detailed category guides, plan pages, calculators, claims guide, FAQ and glossary.

**By:** Ichshanackiyan R · [github.com/Ichshanackiyan](https://github.com/Ichshanackiyan)

## Tech stack
| Layer | Tech |
|---|---|
| Frontend | React.js (Vite), React Router, Framer Motion scroll animations, custom CSS |
| Backend | Node.js, Express.js, CORS, dotenv |
| Database | MongoDB (Atlas) via Mongoose — with automatic in-memory demo fallback |
| Images | Unsplash (with graceful onError fallback) |

## Pages
| Route | Page |
|---|---|
| `/` | Home — hero, 10-category grid, stats, insurers strip, why-us, how-it-works, testimonials, FAQ preview |
| `/products` | More Products mega-catalogue — Personal / Business tabs, grouped icon cards (49 products), search |
| `/category/:slug` | Detailed guide per category (term, health, investment, car, bike, travel, home, pet, cyber, business): what/who/features/covered/exclusions/claim steps/documents/premium factors/FAQs + live plans |
| `/plans` | All plans with category, subcategory, insurer, search and sort filters; compare up to 3 |
| `/plan/:id` | Plan detail — features, benefits, exclusions, waiting period, eligibility, documents, related plans, callback form |
| `/quote` | 3-step quote flow (details → server-computed quotes → advisor callback), all 10 categories |
| `/compare` | Side-by-side comparison table (up to 3 plans) |
| `/calculator` | Term cover, health cover and SIP maturity calculators |
| `/claims` | Claim process guide with documents checklist per category |
| `/about` `/faq` `/contact` `/glossary` | About, grouped FAQs, contact/callback, insurance glossary A–Z |

## Features
- 73 seed plans (term 10, health 9, investment 11, car 6, bike 4, travel 4, home 6, pet 4, cyber 4, business 15) with subcategory, exclusions, waiting period and eligibility
- Server-side premium engine: base rate × age × tenure × smoker (×1.45 term/health) × metro loading, sorted cheapest-first; travel tenure is trip days
- Products mega-menu in nav, mobile hamburger menu, Framer Motion scroll animations, Unsplash images with fallback
- Lead capture → `POST /api/leads` (Indian mobile validation, optional planId/message)
- Footer shows live API/DB status and plan count; graceful offline states with fallback catalogue

## Run locally (Mac)
Prerequisites: Node.js 18+ (`node -v`). Then:
```bash
cd kaapidu            # this project folder
npm run install:all   # installs root + server + client dependencies
npm run dev           # starts API (port 5001) + React app (port 5173) together
```
Open **http://localhost:5173**. The React dev server proxies `/api` to `http://localhost:5001`.

> No database setup is required to demo: if `MONGO_URI` is unset or unreachable, the server logs a clear message and runs on in-memory seed data — every API still works.

## Connect MongoDB Atlas (free tier)
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) and sign in.
2. **Create a cluster**: Build a Database → **M0 Free** → provider/region (e.g. AWS, Mumbai `ap-south-1`) → Create.
3. **Database Access** (left sidebar) → Add New Database User → username + password (save them) → role: *Read and write to any database* → Add User.
4. **Network Access** → Add IP Address → **Allow Access From Anywhere** (`0.0.0.0/0`, fine for a demo; restrict to your IP for production) → Confirm. Wait ~1 minute for it to become Active.
5. **Database → Connect → Drivers (Node.js)** → copy the connection string, e.g.
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/kaapidu?retryWrites=true&w=majority`
   Replace `<username>`/`<password>` with your database user (URL-encode special characters in the password).
6. Create `server/.env` (copy from `.env.example`):
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/kaapidu?retryWrites=true&w=majority
   PORT=5001
   CLIENT_ORIGIN=http://localhost:5173
   ```
7. Seed the plans and start:
   ```bash
   npm run seed     # upserts 73 plans into Atlas by id (optional — server auto-upserts on boot, leads are never wiped)
   npm run dev
   ```
   Console should print `Connected to MongoDB.` and the site footer shows 🟢 MongoDB connected. Leads submitted on the site now persist in the `leads` collection (viewable in Atlas → Browse Collections).

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | `{ status, dbMode, planCount }` |
| GET | `/api/categories` | Grouped product catalogue (personal + business tabs, sections, items) |
| GET | `/api/plans?category=&subcategory=&search=&insurer=&sort=price\|claim\|rating` | List/filter/sort plans |
| GET | `/api/plans/:id` | Single plan detail |
| POST | `/api/quotes` | Body `{category, age, cover, tenure, smoker, city}` → sorted computed quotes (age required only for term/health; travel tenure = trip days) |
| POST | `/api/leads` | Body `{name, phone, category?, city?, planId?, message?}` |
| GET | `/api/leads` | Demo/admin list of captured leads |

Example:
```bash
curl -X POST http://localhost:5001/api/quotes -H 'Content-Type: application/json' \
  -d '{"category":"term","age":28,"cover":10000000,"tenure":30,"smoker":false,"city":"Chennai"}'
```

## Project structure
```
kaapidu/
├── client/            # React (Vite) app — src/pages/ (Home, Products, Category, Plans, PlanDetail, Quote, Calculator, Claims, Compare, Static), content.js, components/
├── server/
│   ├── index.js       # Express app + MongoDB connect with in-memory fallback
│   ├── models/        # Mongoose schemas: Plan, Lead
│   ├── data/          # plans.js (73 seed plans) + categories.js (49-item catalogue)
│   ├── utils/premium.js  # premium computation engine
│   ├── utils/upsertPlans.js  # Atlas upsert-by-id (never wipes leads)
│   └── seed.js        # npm run seed
├── package.json       # dev / install:all / seed / build scripts (concurrently)
└── .env.example
```

## Scripts
`npm run install:all` · `npm run dev` (client+server) · `npm run seed` · `npm run build` (client production build) · `npm start` (API only)

## Demo flow (2–3 minutes)
1. Home → **Products** mega-menu → Personal tab catalogue → click **Cancer Insurance** (or any card).
2. Category page: guide, exclusions, claim steps, live plans → open a **plan detail** page.
3. **Get Quote** → term, age 28, ₹1 Crore, Chennai → sorted quotes → tick 2–3 → **Compare**.
4. **Calculator** → term cover from income → CTA back into quote. **Claims** page documents checklist.
5. Request a callback (lead saved via API; footer shows MongoDB vs demo mode).

## Push to GitHub
```bash
git init
git add .
git commit -m "Kaapidu: full-stack insurance comparison (React + Express + MongoDB)"
# create an empty repo named "kaapidu" at github.com/new first, then:
git remote add origin https://github.com/Ichshanackiyan/kaapidu.git
git branch -M main
git push -u origin main
```

## Honest demo-data note
Kaapidu is a portfolio/interview project. All insurer names (KaapiduLife, Nova Health, Shield General, …), plans, claim ratios, testimonials and premiums are **fictional and illustrative** — computed by a simplified demo pricing model, not real insurance offers. No real policy can be bought here.
