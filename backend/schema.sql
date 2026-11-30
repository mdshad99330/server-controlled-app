-- =======================================================
-- Supabase PostgreSQL Schema for Server-Controlled App
-- Run this in Supabase Dashboard -> SQL Editor (100% Free)
-- =======================================================

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Server-Driven UI Screens Table
CREATE TABLE IF NOT EXISTS public.ui_screens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    screen_name TEXT UNIQUE NOT NULL,
    layout_config JSONB NOT NULL,
    version TEXT DEFAULT '1.0.0',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create App Settings Table
CREATE TABLE IF NOT EXISTS public.app_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ui_screens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- 5. Public Read Policy for UI Screens (Mobile App needs to fetch screen layouts without token)
CREATE POLICY "Allow public read access to ui_screens"
ON public.ui_screens FOR SELECT
USING (true);

-- 6. Public Read Policy for App Settings
CREATE POLICY "Allow public read access to app_settings"
ON public.app_settings FOR SELECT
USING (true);

-- 7. Insert Initial Home Layout Data
INSERT INTO public.ui_screens (screen_name, layout_config, version)
VALUES (
    'home',
    '{
      "screen": "home",
      "version": "1.0.0",
      "theme": {
        "primaryColor": "#FF2E93",
        "secondaryColor": "#7928CA",
        "backgroundColor": "#0B0F19",
        "surfaceColor": "#161F30",
        "textColor": "#F9FAFB",
        "accentColor": "#F59E0B"
      },
      "appBar": {
        "title": "LIVE STREAM",
        "subtitle": "Server Controlled UI",
        "showSearch": true,
        "showNotifications": true
      },
      "sections": [
        {
          "id": "ticker_notice",
          "type": "notice_bar",
          "title": "Daily Contest",
          "message": "Diamond reward pool increased to 50,000! Tap to join.",
          "action": "NAVIGATE",
          "target": "/events/talent-hunt"
        },
        {
          "id": "hero_banners",
          "type": "carousel",
          "autoplay": true,
          "intervalMs": 4000,
          "items": [
            {
              "id": "b1",
              "imageUrl": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
              "title": "Mega Music Fest 2026",
              "badge": "FEATURED",
              "action": "OPEN_MODAL",
              "target": "music_fest_details"
            },
            {
              "id": "b2",
              "imageUrl": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80",
              "title": "Live PK Battle: Season 4",
              "badge": "HOT",
              "action": "NAVIGATE",
              "target": "/pk-battle"
            }
          ]
        },
        {
          "id": "quick_actions",
          "type": "grid",
          "columns": 4,
          "items": [
            { "id": "qa_live", "title": "Go Live", "icon": "video", "color": "#FF2E93", "action": "NATIVE_TOAST", "target": "Starting live camera..." },
            { "id": "qa_party", "title": "Party Room", "icon": "users", "color": "#3B82F6", "action": "NAVIGATE", "target": "/party" },
            { "id": "qa_ranking", "title": "Top Rank", "icon": "trophy", "color": "#F59E0B", "action": "NAVIGATE", "target": "/ranks" },
            { "id": "qa_wallet", "title": "Wallet", "icon": "credit-card", "color": "#10B981", "action": "NAVIGATE", "target": "/wallet" }
          ]
        }
      ]
    }'::jsonb,
    '1.0.0'
)
ON CONFLICT (screen_name) DO NOTHING;
