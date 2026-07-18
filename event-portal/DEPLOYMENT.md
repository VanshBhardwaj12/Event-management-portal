# Deploying Vertex live

Free-tier stack: **MongoDB Atlas** (database) + **Render** (backend) + **Vercel** (frontend). About 10 minutes total.

## 1. Database — MongoDB Atlas

1. Create a free account at mongodb.com/cloud/atlas → create a free M0 cluster.
2. Database Access → add a user with a password.
3. Network Access → Add IP Address → "Allow access from anywhere" (0.0.0.0/0) — fine for a class assignment.
4. Connect → Drivers → copy the connection string, e.g.
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/event_portal`

## 2. Backend — Render

1. Push this repo to GitHub.
2. render.com → New → Web Service → connect your repo, root directory `backend`.
3. Build command: `npm install`  Start command: `node server.js`
4. Add environment variables (from `backend/.env.example`):
   - `MONGO_URI` → your Atlas connection string
   - `JWT_SECRET` → any long random string
   - `JWT_EXPIRES_IN` → `7d`
   - `CLIENT_ORIGIN` → your Vercel URL (add after step 3, then redeploy)
   - Optional: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` for email confirmations
5. Deploy. Once live, run the seed script once via Render's Shell tab: `node utils/seed.js`.
6. Note your backend URL, e.g. `https://vertex-backend.onrender.com`.

## 3. Frontend — Vercel

1. vercel.com → New Project → import the same repo, root directory `frontend`.
2. Framework preset: Vite. Build command `npm run build`, output directory `dist` (Vercel usually detects this automatically).
3. Environment variable: `VITE_API_URL` → `https://vertex-backend.onrender.com/api`
4. Deploy. Vercel gives you a URL like `https://vertex-events.vercel.app`.
5. Go back to Render and set `CLIENT_ORIGIN` to that Vercel URL, then redeploy the backend so CORS allows it.

## 4. Verify

Open your Vercel URL, register a student account, browse events, and log in as the seeded admin (`admin@college.edu` / `Admin@123`) to confirm the admin panel works against the live database.

## Alternative: single Docker deployment

If you'd rather run one box instead of three services, the included `docker-compose.yml` at the project root spins up MongoDB + backend + frontend together on any VM (e.g. an AWS EC2 instance or a DigitalOcean droplet) with Docker installed:

```bash
docker compose up --build -d
```

Point a domain at the VM's IP, or just share `http://<vm-ip>:5173` for grading.
