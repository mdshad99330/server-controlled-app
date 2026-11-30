# Server-Controlled Android Application (Poppo Live Style Architecture)

A production-grade, zero-budget, mobile-driven Server-Driven UI (SDUI) system developed for Android.

---

## 📁 Project Architecture

```text
server-controlled-app/
├── backend/                 # Node.js + Express API + Supabase PostgreSQL
├── frontend-app/            # React SDUI Engine (Deployed to Cloudflare Pages)
├── admin-dashboard/         # React Admin CMS for live UI updates
├── android/                 # Native Android Java Shell (WebView + Bridge)
├── .github/workflows/       # GitHub Actions CI/CD (Cloud APK Builder)
└── render.yaml              # 1-Click Render Deploy configuration
```

---

## 🚀 How to Run Locally on Mobile (Termux / Acode)

### 1. Run Backend API
```bash
cd backend
pnpm install
pnpm dev
# Running on http://localhost:5000
```

### 2. Run React SDUI Frontend
```bash
cd frontend-app
pnpm install
pnpm dev
# Running on http://localhost:3000
```

### 3. Run Admin Dashboard CMS
```bash
cd admin-dashboard
pnpm install
pnpm dev
# Running on http://localhost:3001
```

---

## ☁️ Zero-Budget Free Cloud Deployment

### 1. Backend on Render (Free)
1. Push code to your free GitHub repository.
2. Go to [dashboard.render.com](https://dashboard.render.com) -> New **Web Service**.
3. Select your repository. Root directory: `backend`, Build: `pnpm install`, Start: `pnpm start`.
4. Copy your live Render URL (e.g. `https://your-api.onrender.com`).

### 2. Frontend on Cloudflare Pages (Free & Unlimited)
1. Go to [dash.cloudflare.com](https://dash.cloudflare.com) -> **Compute (Workers & Pages)** -> **Pages**.
2. Connect your GitHub repository.
3. Framework: **Vite**, Root directory: `frontend-app`, Build command: `npm run build`, Output: `dist`.
4. Environment variable: `VITE_API_URL` = your live Render URL.
5. Deploy! You will get a live URL: `https://your-app.pages.dev`.

### 3. Admin Dashboard on Cloudflare Pages (Free)
1. Repeat the same step with Root directory: `admin-dashboard`.
2. Environment variable: `VITE_API_URL` = your live Render URL.

### 4. Build APK without PC (GitHub Actions)
1. In `android/app/src/main/java/com/servercontrolled/app/MainActivity.java`, update `PRODUCTION_WEB_URL` with your Cloudflare Pages URL.
2. Push your code to GitHub `main` branch.
3. Open GitHub on your phone browser -> go to **Actions** tab.
4. Click on **Build & Release APK** workflow -> Download `LivePoppo-SDUI-debug-apk.zip`.
5. Extract and install the APK on your Android phone!

---

## 🗄️ Supabase Database Setup (Free)
1. Create a free project on [supabase.com](https://supabase.com).
2. Go to **SQL Editor** -> Paste contents of `backend/schema.sql` -> Click **Run**.
3. Copy **Project URL** and **Service Role Secret Key** into your Render environment variables or `backend/.env`.
