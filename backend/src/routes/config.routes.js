import { Router } from 'express';
import { supabase, isSupabaseConfigured } from '../config/supabase.js';
import { runtimeStore, initialHomeConfig, defaultAppSettings } from '../data/defaultConfig.js';

const router = Router();

const getScreenConfig = async (screenName) => {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('ui_screens')
      .select('*')
      .eq('screen_name', screenName)
      .single();

    if (!error && data) {
      return { source: 'supabase', config: data.layout_config };
    }
  }

  const config = runtimeStore.screens[screenName] || {
    screen: screenName,
    title: screenName.toUpperCase(),
    theme: initialHomeConfig.theme,
    navigation: initialHomeConfig.navigation,
    sections: []
  };

  return { source: 'memory_store', config };
};

// Get dynamic UI configuration for a specific screen (e.g. 'home', 'profile')
router.get('/screen/:name', async (req, res) => {
  try {
    const screenName = req.params.name.toLowerCase();
    const { source, config } = await getScreenConfig(screenName);
    return res.json({ success: true, source, config });
  } catch (error) {
    console.error('Error fetching screen config:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch screen layout.' });
  }
});

// Get navigation configuration
router.get('/navigation', async (req, res) => {
  try {
    const { source, config } = await getScreenConfig('home');
    return res.json({
      success: true,
      source,
      navigation: config.navigation || initialHomeConfig.navigation
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch navigation.' });
  }
});

// Get active banners from home configuration
router.get('/banners', async (req, res) => {
  try {
    const { source, config } = await getScreenConfig('home');
    const carousel = (config.sections || []).find((s) => s.type === 'carousel');
    return res.json({
      success: true,
      source,
      banners: carousel?.items || []
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch banners.' });
  }
});

// App settings endpoint
router.get('/app-settings', async (req, res) => {
  try {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('app_settings')
        .select('value')
        .eq('key', 'global')
        .single();

      if (!error && data?.value) {
        return res.json({ success: true, source: 'supabase', settings: data.value });
      }
    }

    res.json({
      success: true,
      source: 'memory_store',
      settings: runtimeStore.appSettings || defaultAppSettings
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to load app settings.' });
  }
});

export default router;
