# Vertex — College Event Management Portal

A full-stack MERN application for discovering, registering for, and managing college events. Built for a timed take-home assignment; scoped for clean architecture and complete core features over breadth.

## Stack

- **Frontend:** React 18 (Vite), React Router, Axios, Tailwind CSS
- **Backend:** Node.js, Express, JWT auth, bcrypt
- **Database:** MongoDB (Mongoose)

## Features

### Authentication
- Student registration & login, JWT-based sessions, protected routes (student vs admin), logout.

### Student Dashboard
- Browse upcoming events, view registered events (upcoming/past), cancel a registration, view announcements, edit profile. Fully responsive.

### Event Listing
- Each event has a banner, name, description, date/time/venue, category, registration deadline, seats available, and a Register button. Includes **search**, **category filters**, and **pagination** (bonus features).

### Admin Panel
- Create / edit / delete events, view per-event registrations, publish announcements, and an **analytics dashboard** (events by category, most-popular events, registration counts) — bonus features.

### Other bonus features implemented
- **QR code registration** — every registration generates a QR ticket (data URL, encoding the registration ID), shown on the event page and student dashboard. Admins can check students in by pasting the scanned registration ID under an event's "Registrations" panel (`POST /api/registrations/checkin/:registrationId`).
- **Email confirmations** — best-effort via Nodemailer; if SMTP env vars aren't set, registration still succeeds and the app just logs that it skipped sending (see `backend/utils/sendEmail.js`). Fill in `SMTP_*` vars in `.env` to activate.
- **Calendar view** — toggle between List/Calendar on the events page; month grid with event-dot indicators, click a date to see that day's events.
- Dark mode (persisted, respects system preference)
- Loading skeletons throughout
- Responsive mobile UI
- Docker deployment (`docker-compose.yml` for one-command local stack) — see `DEPLOYMENT.md` for a live-hosting walkthrough (Render + Vercel + Atlas)
- Seat-booking race-condition guard via an atomic conditional update (`$expr`) — no double-booking under concurrent requests, without requiring a MongoDB replica set

Not implemented: a live-hosted demo link (see `DEPLOYMENT.md` — I don't have outbound network access in the environment I built this in, so I couldn't deploy it myself; the guide gets you live in ~10 minutes).

## Image Uploads

Event banners now support real file uploads, not just pasted URLs:

- `POST /api/uploads` (any authenticated user, rate-limited to 40/15min) accepts a single `multipart/form-data` file under the `image` field, validates it's actually JPEG/PNG/WEBP/GIF and ≤5MB, writes it to `backend/uploads/` under a random filename (the original filename/extension is never trusted), and returns `{ url }` — an absolute URL served via `GET /uploads/:filename`.
- The admin event form (`EventFormModal.jsx`) has a drag-and-drop / click-to-upload dropzone with a live preview; pasting a URL is still available as a fallback under "Or paste an image URL instead."
- `EventCard` and `EventDetails` already rendered `bannerUrl` as an `<img>` — this just gives admins a real way to populate it instead of needing to host the image themselves first.
- In Docker, uploaded files persist in a named volume (`backend_uploads`) so they survive container restarts/rebuilds.

## Security & Production Hardening

- **Helmet** — sets secure HTTP headers by default.
- **express-rate-limit** — global API limiter (300 req/15min), a tighter limiter on `/api/auth/*` (20/15min, brute-force resistant) and a per-minute limiter on event registration.
- **express-mongo-sanitize** — strips `$`/`.` operator-injection payloads from `req.body`/`query`/`params`.
- **hpp** — blocks HTTP parameter pollution on query strings.
- **express-validator** — field-level validation on every write route (auth, events, announcements, registrations), returning structured `{ field, message }` errors instead of trusting `req.body` directly.
- **compression** — gzip response bodies.
- **winston + morgan** — structured request/error logging (JSON in production, colorized in dev) instead of raw `console.log`.
- **Startup checks** — the server refuses to boot in `NODE_ENV=production` if `JWT_SECRET`/`MONGO_URI` are missing or `JWT_SECRET` is under 32 characters.
- **Graceful shutdown** — `SIGTERM`/`SIGINT` drain in-flight requests before exiting (important for zero-downtime deploys/container restarts).
- Additional Mongo indexes on `Event.date`, `Event.category`, `Event.isPublished+date`, `Registration.event+status`, and `Announcement.createdAt` for the query patterns the app actually uses.
- Tailwind now compiles at build time (PostCSS) instead of loading the `cdn.tailwindcss.com` script — removes the "should not be used in production" warning, purges unused CSS, and cuts shipped CSS from an unminified multi-MB stylesheet to ~20KB.

## Database Design

Four collections, referenced by ObjectId:

| Collection | Key fields |
|---|---|
| **User** | name, email (unique), password (hashed), role (`student`/`admin`), department |
| **Event** | title, description, bannerUrl, category, date, time, venue, registrationDeadline, totalSeats, seatsBooked, createdBy → User |
| **Registration** | student → User, event → Event, status (`registered`/`cancelled`), qrCode (data URL), checkedIn, checkedInAt; unique compound index on (student, event) prevents duplicate active registrations |
| **Announcement** | title, message, event → Event (optional), createdBy → User |

`seatsAvailable` and `isRegistrationOpen` are computed virtuals on Event rather than stored, so they can never drift out of sync.

## Project structure

```
event-portal/
├── backend/
│   ├── config/db.js
│   ├── models/           User, Event, Registration, Announcement
│   ├── controllers/      auth, event, registration, announcement
│   ├── routes/
│   ├── middleware/       auth (JWT verify + adminOnly), errorHandler
│   ├── utils/            generateToken, seed.js
│   └── server.js
├── frontend/
│   └── src/
│       ├── api/axios.js          # axios instance + auth interceptor
│       ├── context/AuthContext.jsx
│       ├── components/           # Navbar, EventCard, Skeletons, Pagination, route guards
│       └── pages/
│           ├── Home, Login, Register, EventDetails, Dashboard, Announcements, Profile
│           └── admin/             AdminLayout, AdminOverview, AdminEvents, AdminAnnouncements, EventFormModal
├── docker-compose.yml
└── README.md
```

## Running locally

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongod`) **or** a MongoDB Atlas connection string

### 1. Backend

```bash
cd backend
cp .env.example .env      # edit MONGO_URI / JWT_SECRET if needed
npm install
npm run seed               # creates an admin user + 2 sample events
npm run dev                # starts on http://localhost:5000
```

Seeded admin login: **admin@college.edu / Admin@123**

### 2. Frontend

```bash
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                # starts on http://localhost:5173
```

Open `http://localhost:5173`. Register as a student, or log in as the seeded admin to manage events and announcements.

### Option: run everything with Docker

```bash
docker compose up --build
```
This starts MongoDB, the backend (port 5000), and the built frontend (port 5173) together. Run `npm run seed` once against the containerized backend (or exec into it) to get the demo admin account.

## API overview

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET/PUT | `/api/auth/me` | Authenticated |
| GET | `/api/events?search=&category=&page=&limit=&upcoming=` | Public |
| GET | `/api/events/:id` | Public |
| POST/PUT/DELETE | `/api/events/:id` | Admin |
| GET | `/api/events/stats/summary` | Admin |
| POST/DELETE | `/api/registrations/:eventId` | Student |
| GET | `/api/registrations/mine` | Student |
| GET | `/api/registrations/event/:eventId` | Admin |
| POST | `/api/registrations/checkin/:registrationId` | Admin |
| GET | `/api/announcements` | Authenticated |
| POST/DELETE | `/api/announcements` | Admin |

## Design notes / engineering decisions

- **No Mongoose transactions** for seat booking — they require a replica-set MongoDB, which most local/dev setups don't have. Instead, seat claims use an atomic `findOneAndUpdate` with an `$expr` guard (`seatsBooked < totalSeats`), which is safe under concurrent requests on a standalone Mongo instance.
- **Virtuals over stored derived fields** (`seatsAvailable`, `isRegistrationOpen`) so the UI never shows stale seat counts.
- **Route ordering**: `/api/events/stats/summary` is registered before `/api/events/:id` to avoid Express treating "stats" as an `:id` param.
- **Tailwind via CDN** in `index.html` — chosen deliberately to remove PostCSS build-config as a point of failure under a hard deadline; trivially swappable for a compiled Tailwind setup later.

## What I'd do next (given more time)

1. Real QR scanning in the browser (camera-based, via a library like `html5-qrcode`) instead of paste-the-ID check-in
2. Cloudinary/S3 image upload for event banners instead of URL-only
3. Waitlists for full events, with auto-promotion on cancellation
4. Live deployment (see `DEPLOYMENT.md`)
