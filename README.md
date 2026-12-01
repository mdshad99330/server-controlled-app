# Server-Controlled Android Application (Poppo Live Style Architecture)

A zero-budget Server-Driven UI (SDUI) system hosted on **Vercel + Supabase**, with a native **Google Android Studio (Java WebView)** client.

---

## Project Architecture

```text
server-controlled-app/
├── backend/                 # Node.js + Express API (Vercel Serverless + Supabase)
├── frontend-app/            # React SDUI Engine (Vercel)
├── admin-dashboard/         # React Admin CMS with JWT Login & Live Simulator (Vercel)
├── android/                 # Native Android Java Project (Google Android Studio)
└── .github/workflows/       # Optional GitHub Actions APK workflow
```

---

## 1. Database Setup: Supabase (Free Tier)

1. Create a free project on [supabase.com](https://supabase.com).
2. Open **SQL Editor** -> paste contents of `backend/schema.sql` -> click **Run**.
3. Copy your **Project URL** (`SUPABASE_URL`) and **Service Role Key** (`SUPABASE_SERVICE_ROLE_KEY`).

> Note: Because Vercel Serverless Functions are stateless, connecting Supabase is required so Admin Dashboard changes persist permanently.

---

## 2. Hosting on Vercel (Free Tier — 3 Separate Projects from 1 Repo)

Import `mdshad99330/server-controlled-app` on [vercel.com](https://vercel.com) **3 times**, changing only the **Root Directory** each time:

### A. Backend API (`backend`)
- **Root Directory**: `backend`
- **Framework Preset**: Other
- **Environment Variables**:
  - `JWT_SECRET` = any strong random string
  - `SUPABASE_URL` = your Supabase project URL
  - `SUPABASE_SERVICE_ROLE_KEY` = your Supabase service role key
  - `ADMIN_DEFAULT_PASSWORD` = optional default password (defaults to `admin123` for memory fallback)
- Copy your deployed backend URL, e.g. `https://your-backend.vercel.app`.

### B. Mobile Web Frontend (`frontend-app`)
- **Root Directory**: `frontend-app`
- **Framework Preset**: Vite
- **Environment Variables**:
  - `VITE_API_URL` = `https://your-backend.vercel.app`
- Copy your deployed frontend URL, e.g. `https://your-frontend.vercel.app`.

### C. Admin Dashboard CMS (`admin-dashboard`)
- **Root Directory**: `admin-dashboard`
- **Framework Preset**: Vite
- **Environment Variables**:
  - `VITE_API_URL` = `https://your-backend.vercel.app`
- Note: When using Supabase, create your admin user in Supabase `users` table (with `role = 'admin'` and bcrypt password hash) or register via `/api/v1/auth/register` and promote the user to `admin` in Supabase Table Editor.

---

## 3. Build APK in Google Android Studio

1. Clone or download this repo from GitHub.
2. Open **Google Android Studio** -> **Open** -> select the `android/` folder inside `server-controlled-app`.
3. Wait for Gradle Sync to finish.
4. Open `android/app/src/main/res/values/strings.xml` and update:
   - `vercel_app_url` -> `https://your-frontend.vercel.app`
   - `allowed_domain` -> `your-frontend.vercel.app`
5. Click **Build -> Build Bundle(s) / APK(s) -> Build APK(s)** (or **Run** on an emulator/device).

### WebView Security Included
- HTTPS enforced (`usesCleartextTraffic="false"` + `network_security_config.xml`).
- Untrusted external domains blocked from loading inside WebView (`shouldOverrideUrlLoading` domain allowlist).
- File/Content URL access disabled (`setAllowFileAccess(false)`, `setAllowUniversalAccessFromFileURLs(false)`).
- Hardware back navigation + offline retry screen + loading overlay.
