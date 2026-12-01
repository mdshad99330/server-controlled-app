import { Router } from 'express';
import { supabase, isSupabaseConfigured } from '../config/supabase.js';
import { runtimeStore, initialHomeConfig, defaultAppSettings } from '../data/defaultConfig.js';
import { authenticateToken, requireAdmin } from '../middlewares/auth.js';

const router = Router();

// Admin authorization guard: verifies JWT admin role OR server-configured ADMIN_SECRET_KEY
const adminAuthGuard = (req, res, next) => {
  const secretHeader = req.headers['x-admin-secret'];
  const configuredSecret = process.env.ADMIN_SECRET_KEY;

  if (configuredSecret && secretHeader && secretHeader === configuredSecret) {
    req.user = { role: 'admin', name: 'Master Key Admin' };
    return next();
  }

  authenticateToken(req, res, () => {
    requireAdmin(req, res, next);
  });
};

// Update screen configuration (Publish live to all app users)
router.put('/screen/:name', adminAuthGuard, async (req, res) => {
  try {
    const screenName = req.params.name.toLowerCase();
    const newConfig = req.body;

    if (!newConfig || typeof newConfig !== 'object' || Array.isArray(newConfig)) {
      return res.status(400).json({ success: false, message: 'Invalid configuration payload.' });
    }

    if (newConfig.sections && !Array.isArray(newConfig.sections)) {
      return res.status(400).json({ success: false, message: 'sections must be an array.' });
    }

    newConfig.updatedAt = new Date().toISOString();
    newConfig.screen = screenName;

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('ui_screens')
        .upsert({
          screen_name: screenName,
          layout_config: newConfig,
          version: newConfig.version || '1.0.0',
          updated_at: new Date().toISOString()
        }, { onConflict: 'screen_name' });

      if (error) throw error;
    }

    runtimeStore.screens[screenName] = newConfig;

    res.json({
      success: true,
      message: `Screen '${screenName}' published successfully.`,
      config: newConfig
    });
  } catch (error) {
    console.error('Error publishing screen config:', error);
    res.status(500).json({ success: false, message: 'Failed to publish screen configuration.' });
  }
});

// Update navigation configuration directly
router.put('/navigation', adminAuthGuard, async (req, res) => {
  try {
    const { navigation } = req.body;
    if (!Array.isArray(navigation)) {
      return res.status(400).json({ success: false, message: 'navigation must be an array.' });
    }

    const currentHome = runtimeStore.screens.home || JSON.parse(JSON.stringify(initialHomeConfig));
    const updatedConfig = {
      ...currentHome,
      navigation,
      updatedAt: new Date().toISOString()
    };

    if (isSupabaseConfigured) {
      const { data } = await supabase
        .from('ui_screens')
        .select('layout_config')
        .eq('screen_name', 'home')
        .single();

      const merged = { ...(data?.layout_config || updatedConfig), navigation, updatedAt: new Date().toISOString() };
      const { error } = await supabase
        .from('ui_screens')
        .upsert({
          screen_name: 'home',
          layout_config: merged,
          updated_at: new Date().toISOString()
        }, { onConflict: 'screen_name' });
      if (error) throw error;
      runtimeStore.screens.home = merged;
      return res.json({ success: true, navigation: merged.navigation });
    }

    runtimeStore.screens.home = updatedConfig;
    res.json({ success: true, navigation: updatedConfig.navigation });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update navigation.' });
  }
});

// Update global app settings
router.put('/app-settings', adminAuthGuard, async (req, res) => {
  try {
    const newSettings = req.body;
    if (!newSettings || typeof newSettings !== 'object') {
      return res.status(400).json({ success: false, message: 'Invalid settings object.' });
    }

    const merged = { ...defaultAppSettings, ...runtimeStore.appSettings, ...newSettings };

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('app_settings')
        .upsert({
          key: 'global',
          value: merged,
          description: 'Global application settings',
          updated_at: new Date().toISOString()
        }, { onConflict: 'key' });
      if (error) throw error;
    }

    runtimeStore.appSettings = merged;
    res.json({ success: true, settings: merged });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update app settings.' });
  }
});

// Reset screen configuration to initial template
router.post('/screen/:name/reset', adminAuthGuard, async (req, res) => {
  try {
    const screenName = req.params.name.toLowerCase();
    const defaultTemplate = screenName === 'home' ? JSON.parse(JSON.stringify(initialHomeConfig)) : {
      screen: screenName,
      title: screenName.toUpperCase(),
      theme: initialHomeConfig.theme,
      navigation: initialHomeConfig.navigation,
      sections: []
    };

    if (isSupabaseConfigured) {
      await supabase
        .from('ui_screens')
        .upsert({
          screen_name: screenName,
          layout_config: defaultTemplate,
          updated_at: new Date().toISOString()
        }, { onConflict: 'screen_name' });
    }

    runtimeStore.screens[screenName] = defaultTemplate;

    res.json({
      success: true,
      message: `Screen '${screenName}' has been reset to defaults.`,
      config: defaultTemplate
    });
  } catch (error) {
    console.error('Error resetting screen:', error);
    res.status(500).json({ success: false, message: 'Failed to reset screen.' });
  }
});

// List all managed screens
router.get('/screens', adminAuthGuard, (req, res) => {
  res.json({
    success: true,
    screens: Object.keys(runtimeStore.screens)
  });
});

// List registered users
router.get('/users', adminAuthGuard, async (req, res) => {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('users').select('id, email, name, role, created_at');
    if (!error && data) return res.json({ success: true, users: data });
  }

  const users = runtimeStore.users.map(({ passwordHash, ...safeUser }) => safeUser);
  res.json({ success: true, users });
});

// Update a user's role (admin/user)
router.put('/users/:id/role', adminAuthGuard, async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be user or admin.' });
    }

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('users')
        .update({ role, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select('id, email, name, role, created_at')
        .single();
      if (error) throw error;
      return res.json({ success: true, user: data });
    }

    const user = runtimeStore.users.find((u) => u.id === id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    user.role = role;
    const { passwordHash, ...safeUser } = user;
    res.json({ success: true, user: safeUser });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update user role.' });
  }
});

export default router;
