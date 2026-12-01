import bcrypt from 'bcryptjs';

export const initialHomeConfig = {
  screen: "home",
  version: "1.0.0",
  updatedAt: new Date().toISOString(),
  theme: {
    primaryColor: "#FF2E93",
    secondaryColor: "#7928CA",
    backgroundColor: "#0B0F19",
    surfaceColor: "#161F30",
    textColor: "#F9FAFB",
    accentColor: "#F59E0B"
  },
  appBar: {
    title: "LIVE STREAM",
    subtitle: "Server Controlled UI",
    showSearch: true,
    showNotifications: true
  },
  navigation: [
    { id: "home", label: "Home", icon: "home", action: "SWITCH_TAB", target: "home" },
    { id: "live", label: "Live", icon: "video", action: "SWITCH_TAB", target: "live" },
    { id: "broadcast", label: "LIVE", icon: "plus", isCenterCta: true, action: "NATIVE_TOAST", target: "Opening Live Broadcaster..." },
    { id: "chat", label: "Chat", icon: "message-circle", action: "SWITCH_TAB", target: "chat" },
    { id: "profile", label: "Profile", icon: "user", action: "SWITCH_TAB", target: "profile" }
  ],
  sections: [
    {
      id: "ticker_notice",
      type: "notice_bar",
      title: "Daily Talent Hunt Contest",
      message: "Diamond reward pool increased to 50,000! Tap to join.",
      action: "NAVIGATE",
      target: "/events/talent-hunt"
    },
    {
      id: "hero_banners",
      type: "carousel",
      autoplay: true,
      intervalMs: 4000,
      items: [
        {
          id: "b1",
          imageUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
          title: "Mega Music Fest 2026",
          badge: "FEATURED",
          action: "OPEN_MODAL",
          target: "Join live DJ sets and exclusive performances every weekend at 8 PM!"
        },
        {
          id: "b2",
          imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80",
          title: "Live PK Battle: Season 4",
          badge: "HOT",
          action: "NAVIGATE",
          target: "/pk-battle"
        },
        {
          id: "b3",
          imageUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80",
          title: "VIP Lounge Pass - 50% Off",
          badge: "SPECIAL",
          action: "NATIVE_TOAST",
          target: "VIP Discount activated on your account!"
        }
      ]
    },
    {
      id: "quick_actions",
      type: "grid",
      columns: 4,
      items: [
        {
          id: "qa_live",
          title: "Go Live",
          icon: "video",
          color: "#FF2E93",
          action: "NATIVE_TOAST",
          target: "Starting live stream camera..."
        },
        {
          id: "qa_party",
          title: "Party Room",
          icon: "users",
          color: "#3B82F6",
          action: "NAVIGATE",
          target: "/party"
        },
        {
          id: "qa_ranking",
          title: "Top Rank",
          icon: "trophy",
          color: "#F59E0B",
          action: "NAVIGATE",
          target: "/ranks"
        },
        {
          id: "qa_wallet",
          title: "Wallet",
          icon: "credit-card",
          color: "#10B981",
          action: "NAVIGATE",
          target: "/wallet"
        }
      ]
    },
    {
      id: "featured_hosts",
      type: "horizontal_cards",
      title: "Popular Live Hosts",
      subtitle: "Join their rooms right now",
      items: [
        {
          id: "host_1",
          name: "Riya Sharma",
          badge: "LIVE 4.2k",
          tag: "Singing & Chat",
          avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
          action: "JOIN_STREAM",
          target: "riya_live_room"
        },
        {
          id: "host_2",
          name: "Kabir DJ",
          badge: "LIVE 8.1k",
          tag: "EDM Remixes",
          avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
          action: "JOIN_STREAM",
          target: "kabir_dj_room"
        },
        {
          id: "host_3",
          name: "Aarohi Star",
          badge: "LIVE 1.9k",
          tag: "Gaming & Fun",
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
          action: "JOIN_STREAM",
          target: "aarohi_star_room"
        }
      ]
    },
    {
      id: "bottom_cta",
      type: "cta_banner",
      title: "Earn Coins by Streaming",
      subtitle: "Sign up as an official agency host today",
      buttonText: "Apply Now",
      action: "NATIVE_TOAST",
      target: "Agency application opening soon!"
    }
  ]
};

export const defaultAppSettings = {
  appName: "LivePoppo Server Controlled",
  minSupportedVersion: "1.0.0",
  latestVersion: "1.0.4",
  maintenanceMode: false,
  supportUrl: "https://example.com/support",
  features: {
    liveStreaming: true,
    partyRooms: true,
    walletRecharge: true
  }
};

// In-memory runtime store fallback when Supabase is not yet configured
export const runtimeStore = {
  screens: {
    home: JSON.parse(JSON.stringify(initialHomeConfig))
  },
  appSettings: { ...defaultAppSettings },
  users: [
    {
      id: "admin_1",
      email: "admin@app.com",
      passwordHash: null, // Lazily hashed on first auth check using ADMIN_DEFAULT_PASSWORD
      name: "Super Admin",
      role: "admin",
      created_at: new Date().toISOString()
    }
  ]
};

export const ensureDefaultAdminHash = async () => {
  const admin = runtimeStore.users.find((u) => u.id === "admin_1");
  if (admin && !admin.passwordHash) {
    const defaultPwd = process.env.ADMIN_DEFAULT_PASSWORD || "admin123";
    admin.passwordHash = await bcrypt.hash(defaultPwd, 10);
  }
};
