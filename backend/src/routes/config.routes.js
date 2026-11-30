import { Router } from 'express';
import { supabase, isSupabaseConfigured } from '../config/supabase.js';
import { runtimeStore, initialHomeConfig } from '../data/defaultConfig.js';

const router = Router();

// Get dynamic UI configuration for a specific screen (e.g. 'home', 'profile')
router.get('/screen/:name', async (req, res) => {
  try {
    const screenName = req.params.name.toLowerCase();

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('ui_screens')
        .select('*')
        .eq('screen_name', screenName)
        .single();

      if (!error && data) {
        return res.json({
          success: true,
          source: 'supabase',
          config: data.layout_config
        });
      }
    }

    // Fallback to runtime store or initial template
    const config = runtimeStore.screens[screenName] || {
      screen: screenName,
      title: screenName.toUpperCase(),
      theme: initialHomeConfig.theme,
      sections: []
    };

    return res.json({
      success: true,
      source: 'memory_store',
      config
    });
  } catch (error) {
    console.error('Error fetching screen config:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch screen layout.' });
  }
});

// App settings endpoint
router.get('/app-settings', (req, res) => {
  res.json({
    success: true,
    settings: {
      appName: "LivePoppo Server Controlled",
      minSupportedVersion: "1.0.0",
      latestVersion: "1.0.4",
      maintenanceMode: false,
      supportUrl: "https://t.me/yourchannel",
      features: {
        liveStreaming: true,
        partyRooms: true,
        walletRecharge: true
      }
    }
  });
});

export default router;
