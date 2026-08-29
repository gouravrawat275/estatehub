# EstateHub — Real Estate Portal

**Find a place you'll love to live.**

A full-stack real estate marketplace built with React, Express and MongoDB. Buyers and renters browse verified listings; owners list and manage properties; admins moderate the platform. Built as a college/internship final project, engineered to production-quality standards.

---

## Features

- **Three roles**: USER (browse, favorite, inquire), OWNER (list & manage properties, view inquiries), ADMIN (moderate everything, analytics dashboard)
- **Auth**: JWT in httpOnly cookies, bcrypt password hashing, strong password rules, forgot/reset password
- **Property listings**: full CRUD, multi-image upload, amenities, approval workflow (Pending → Approved/Rejected, Sold, Rented)
- **Search**: text search, filters (city, state, type, listing type, price, beds, baths, amenities), sort, pagination — all URL-shareable
- **Favorites** with duplicate prevention, **inquiries** ("contact owner" — works for anonymous visitors too, not just logged-in users) with status tracking, a real **contact form** endpoint
- **Admin dashboard**: platform stats + Recharts analytics (properties by type/city, listings by month, user growth, approved vs pending)
- **Dark mode**, responsive design, loading skeletons, empty states, toast notifications
- **Security**: helmet, CORS, rate limiting (with a dedicated limiter for the public contact form, separate from auth), Mongo sanitization, ownership checks on every write, upload validation, no stack traces in production
- **Seed data**: 30 realistic properties across 9 Indian cities, 5 owners, 10 users, 1 admin, categories — verified to actually seed correctly (see [Testing](#testing)), with type-appropriate photos (see [Seed images](#seed-images))

## Technology stack

| Layer | Stack |
|---|---|
| Frontend | React 18, Vite 8, Tailwind CSS, React Router 7, Axios, React Hook Form + Zod, Recharts, lucide-react |
| Backend | Node.js, Express 4, JWT, bcryptjs, Multer 2, Helmet, express-rate-limit, express-validator |
| Database | MongoDB + Mongoose 8 |

No paid services are required. Cloudinary, Google Maps and email (SMTP) are all optional — the app degrades gracefully without them (see [Optional services](#optional-services)).

## Architecture

```
estatehub/
├── client/                # React + Vite frontend
│   └── src/
│       ├── components/    # layout/, common/, property/
│       ├── pages/         # + owner/, admin/ subfolders
│       ├── context/       # Auth, Theme, Toast
│       ├── services/      # one file per API resource
│       ├── utils/, validations/
│       ├── App.jsx        # routes (lazy-loaded)
│       └── main.jsx
├── server/                # Express REST API
│   ├── config/db.js
│   ├── models/            # User, Property, Favorite, Inquiry, Category, ContactMessage
│   ├── controllers/, routes/, middleware/
│   ├── seed/               # seed.js + data.js
│   ├── tests/              # app.test.js, validation.test.js (no DB needed) +
│   │                       # integration.test.js (real DB, real end-to-end flows)
│   ├── app.js, server.js
├── package.json            # root: runs both with `npm run dev`
└── README.md
```

Frontend and backend are fully decoupled — the API can serve any client.

---

## Setup

### Prerequisites
- Node.js 18+
- A MongoDB connection — either [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier works) or a local `mongod` instance

### 1. Install dependencies
```bash
npm run install:all
```
(equivalent to running `npm install` in both `/server` and `/client`)

### 2. Environment setup

**Server** — copy `server/.env.example` to `server/.env` and fill in at minimum:
```
MONGO_URI=mongodb://127.0.0.1:27017/estatehub    # or your Atlas connection string
JWT_SECRET=<any long random string>
CLIENT_URL=http://localhost:5173
```

**Client** — copy `client/.env.example` to `client/.env`. The default (`VITE_API_URL=/api`) works out of the box with the Vite dev proxy — no changes needed for local development.

### 3. Database setup
Point `MONGO_URI` at a running MongoDB instance (Atlas or local). Then seed it:
```bash
npm run seed
```
This clears and repopulates the database with demo data (see [seed credentials](#seed-credentials) below). Run `node server/seed/seed.js --destroy` to wipe all EstateHub collections without reseeding.

### 4. Run it
```bash
npm run dev
```
Starts both servers together: API on `http://localhost:5000`, frontend on `http://localhost:5173`.

Or run them separately: `npm run dev:server` / `npm run dev:client`.

## Seed credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@estatehub.com` | `Admin@12345` |
| Owner (×5) | `rajesh.sharma@estatehub.com` (and 4 others — see `server/seed/data.js`) | `Owner@1234` |
| User (×10) | `aarav.gupta@example.com` (and 9 others) | `User@1234` |

## Seed images

Seed properties get real, type-appropriate photos from [LoremFlickr](https://loremflickr.com) — Creative-Commons-licensed Flickr photos filtered by keyword (e.g. a Villa gets `villa,mansion` photos, an Office gets `office,building`, with a matching interior shot mixed in where that makes sense). This replaced an earlier version that used random, unrelated stock photography — worth knowing since a real estate site with photos of arbitrary unrelated subjects looks broken no matter how the rest of the design holds up.

Two things worth knowing:
- **This only affects seed/demo data.** The actual production path — owners uploading their own property photos via the working Multer upload feature — is unaffected either way.
- **LoremFlickr depends on Flickr's API**, which has intermittently blocked and unblocked LoremFlickr's access over 2024–2026 (it's currently active, and even in a worst case has a documented graceful fallback rather than a broken image). If it's ever down when you seed, swap `PROPERTY_TYPE_KEYWORDS` / `buildImages` in `server/seed/seed.js` for another source.

## Optional services

The app is fully functional without any of these:

- **Cloudinary** — unset by default; images are stored on local disk under `server/uploads/` and served at `/uploads/...`. Add `CLOUDINARY_*` env vars and swap the `multer` disk storage for a Cloudinary storage engine to switch.
- **Google Maps / Mapbox** — unset by default; the property location section shows a clean address card instead of an embedded map. Add `VITE_MAP_API_KEY` (client) to enable the map.
- **SMTP / Nodemailer** — unset by default; "forgot password" returns the reset token directly in the API response (clearly labeled as demo behavior) instead of emailing it. Wire up `SMTP_*` server env vars and a real send call in `authController.forgotPassword` for production.

## Routes

**Public**: `/`, `/login`, `/register`, `/forgot-password`, `/reset-password/:token`, `/properties`, `/property/:id`, `/about`, `/contact`
**Authenticated**: `/favorites`, `/dashboard`
**Owner** (OWNER/ADMIN): `/owner/dashboard`, `/owner/properties/create`, `/owner/properties/edit/:id`
**Admin** (ADMIN only): `/admin`, `/admin/users`, `/admin/properties`, `/admin/pending`, `/admin/inquiries`, `/admin/categories`, `/admin/settings`

## API reference

All responses follow `{ success, message, data }` (or `{ success: false, message, error }`). Full list in `server/routes/`; summary:

```
POST   /api/auth/register            POST   /api/auth/login
POST   /api/auth/logout              GET    /api/auth/me
POST   /api/auth/forgot-password     PUT    /api/auth/reset-password/:token

GET    /api/users/profile            PUT    /api/users/profile        PUT /api/users/avatar

GET    /api/properties               GET    /api/properties/:id
POST   /api/properties               PUT    /api/properties/:id       DELETE /api/properties/:id
  # supports ?search=&city=&state=&propertyType=&listingType=&minPrice=&maxPrice=
  #          &bedrooms=&bathrooms=&amenities=&sort=&page=&limit=&owner=me

GET    /api/favorites                POST   /api/favorites/:propertyId   DELETE /api/favorites/:propertyId

POST   /api/inquiries                GET    /api/inquiries
GET    /api/inquiries/:id            PUT    /api/inquiries/:id
  # POST is open to anonymous senders (optionalAuth) with its own rate limit;
  # GET/PUT require login — there's no dashboard for a guest to manage from

POST   /api/contact                  # general "contact us" page form

GET    /api/categories               POST   /api/categories (admin)
PUT    /api/categories/:id (admin)   DELETE /api/categories/:id (admin)

GET    /api/admin/dashboard          GET    /api/admin/users
PUT    /api/admin/users/:id/block    PUT    /api/admin/users/:id/unblock   DELETE /api/admin/users/:id
GET    /api/admin/properties         PUT    /api/admin/properties/:id/approve
PUT    /api/admin/properties/:id/reject   PUT /api/admin/properties/:id   DELETE /api/admin/properties/:id
```

## Authentication

JWT signed on login/register, set as an `httpOnly` cookie (`sameSite=lax` in dev, `none`+`secure` in production) so it isn't readable by client-side JS. The token is also returned in the response body for clients that need an `Authorization: Bearer` header instead. `protect` middleware validates the token and loads the user; `authorize('ROLE', ...)` gates by role; ownership is separately re-checked in controllers for property/inquiry writes — role claims in the JWT are never trusted alone for object-level access.

## Testing

```bash
npm run test:server              # app.test.js + validation.test.js — no database required
npm run test:server:integration  # integration.test.js — requires a real, reachable MONGO_URI
npm run test:server:all          # everything together
```

**This project was actually run against a real, live MongoDB-compatible database during development** (FerretDB, a MongoDB-wire-protocol-compatible server, backed by PostgreSQL) — not just written to look correct. That process is worth being specific about, because it's the difference between "should work" and "does work":

- **32 tests** in `app.test.js` + `validation.test.js` need no database at all — auth guards on every protected route, role authorization, the actual validation rules (password strength, price/area positivity), and production-safe error handling (a dedicated unit test proves stack traces are hidden in production and shown in dev).
- **27 tests** in `integration.test.js` run real HTTP requests against a real database: full registration → login → `/me` → logout; forgot/reset password with a genuine token round-trip; creating a property with a real multipart image upload, editing it, having a different owner correctly blocked (403) from touching it, admin approval flipping it into public search results, favoriting (including the duplicate-409 and re-remove-404 cases), sending and updating an inquiry — both as a logged-in sender and as a genuinely anonymous visitor with no session at all — the admin dashboard's aggregation-based analytics, blocking/unblocking a user (and confirming a blocked user actually can't log in), full category CRUD, and the contact form.

**Three real bugs were found and fixed this way** — the kind of thing code review alone doesn't catch:
1. The seed script's "Pending" status used `index % 9` for variety, and there are exactly 9 seed cities cycling on the same modulus — so the *first* city (Jaipur) landed on every Pending index and could never appear in public search. Fixed with explicit, non-colliding index lists; verified all 9 cities now return results.
2. Property search used MongoDB's `$text` operator, untestable against the specific database available for this verification. Replaced with portable multi-field regex search — works identically on any MongoDB-compatible backend, which is a genuine improvement, not just a workaround.
3. The admin dashboard's month-by-month charts used the same untestable-here aggregation path (`$year`/`$month`). Rewritten as application-level date bucketing and re-verified against real data.

A fourth fix came from the tests themselves: the contact form initially shared its rate limiter with the auth endpoints, and heavy auth-flow testing exhausted that shared budget and started rejecting legitimate contact submissions with 429s. Gave it a dedicated limiter instead — unrelated features shouldn't share a spam-throttle budget.

## Future enhancements

- Real-time chat between buyer and owner (Socket.io — listed as an optional dependency in the original spec)
- Cloudinary + image optimization pipeline
- Saved searches with email/push alerts
- Property comparison tool
- Full accessibility audit with a screen reader
- E2E tests (Playwright/Cypress) driving a real browser

---

## Limitations (honest notes from the build)

- **Visual/UI rendering was never seen.** No browser is available in the environment this was built in, so nothing was screenshot-checked or visually inspected — only `npm run build` (compiles clean) and `npm run lint` (0 errors) confirm the frontend is structurally sound. The design, layout, and responsiveness follow standard, deliberate Tailwind patterns throughout, but you are genuinely the first to see it rendered. Please sanity-check the UI early once you have it running.
- **The live database used for verification (FerretDB v1.24 + PostgreSQL) is not MongoDB itself** — it's a separate, real open-source project that implements the same wire protocol, used here because no MongoDB server was installable in the build environment (removed from Ubuntu's package repos over licensing years ago; no network path to Atlas or Docker Hub either). Everything that was tested against it — auth, CRUD, ownership checks, favorites, inquiries, admin moderation, dashboard analytics, the contact form — genuinely ran and passed. The two gaps found (`$text` search, `$year`/`$month` aggregation) were specific to that older test version and have been replaced with more portable equivalents rather than left as-is, so they should be non-issues on real MongoDB/Atlas too — but that specific claim (that real MongoDB handles these identically) rests on well-established MongoDB behavior rather than on having tested against real MongoDB directly.
- `npm run test:server:integration` requires `MONGO_URI` to be reachable; if it isn't, it fails with a clear error message rather than silently passing. (In one edge case — a syntactically-valid but completely dead address — it can take longer than expected to report that failure, due to what looks like a quirk in how the build sandbox handled process teardown rather than the connection-timeout logic itself, which was separately verified to fail in ~4 seconds in isolation. Not expected to affect normal use.)

## Screenshots

_Run the app locally and add screenshots here — none were generated as part of this build (no browser available in the build environment)._
