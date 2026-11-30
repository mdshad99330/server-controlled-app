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
  sections: [
    {
      id: "ticker_notice",
      type: "notice_bar",
      title: "Daily Talent Hunt Contest",
      message: "🌟 Diamond reward pool increased to 50,000! Tap to join.",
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
          target: "music_fest_details"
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
      title: "Popular Live Hosts 🔥",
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

// In-memory runtime store for layouts when Supabase is not yet populated
export const runtimeStore = {
  screens: {
    home: { ...initialHomeConfig }
  },
  users: [
    {
      id: "admin_1",
      email: "admin@app.com",
      // Bcrypt hash for password "admin123"
      passwordHash: "$2a$10$wEeVs7G64lWdg2h/lA362Otz8jXk7.n/iS0PzV71a39VwE/lM0Dmi",
      name: "Super Admin",
      role: "admin"
    }
  ]
};
