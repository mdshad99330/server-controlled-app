import { Router } from 'express';
import { supabase, isSupabaseConfigured } from '../config/supabase.js';
import { runtimeStore, initialHomeConfig } from '../data/defaultConfig.js';
import { authenticateToken, requireAdmin } from '../middlewares/auth.js';

const router = Router();

// Middleware: allow JWT admin OR x-admin-secret header for direct developer testing
const adminAuthGuard = (req, res, next) => {
  const secretHeader = req.headers['x-admin-secret'];
  const expectedSecret = process.env.ADMIN_SECRET_KEY || 'admin_master_access_key_9988';

  if (secretHeader && secretHeader === expectedSecret) {
    req.user = { role: 'admin', name: 'Master Key Admin' };
    return next();
  }

  // Otherwise check standard JWT
  authenticateToken(req, res, () => {
    requireAdmin(req, res, next);
  });
};

// Update screen configuration (Publish live to all app users)
router.put('/screen/:name', adminAuthGuard, async (req, res) => {
  try {
    const screenName = req.params.name.toLowerCase();
    const newConfig = req.body;

    if (!newConfig || typeof newConfig !== 'object') {
      return res.status(400).json({ success: false, message: 'Invalid configuration payload.' });
    }

    newConfig.updatedAt = new Date().toISOString();
    newConfig.screen = screenName;

    // Save to Supabase if configured
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('ui_screens')
        .upsert({
          screen_name: screenName,
          layout_config: newConfig,
          updated_at: new Date().toISOString()
        }, { onConflict: 'screen_name' });

      if (error) throw error;
    }

    // Always update runtime store for immediate in-memory availability
    runtimeStore.screens[screenName] = newConfig;

    console.log(`🚀 [ADMIN] Screen '${screenName}' updated and published successfully.`);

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

// Reset screen configuration to initial template
router.post('/screen/:name/reset', adminAuthGuard, async (req, res) => {
  try {
    const screenName = req.params.name.toLowerCase();
    const defaultTemplate = screenName === 'home' ? { ...initialHomeConfig } : {
      screen: screenName,
      title: screenName.toUpperCase(),
      theme: initialHomeConfig.theme,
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

export default router;
