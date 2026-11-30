import { Router } from 'express';
import { isSupabaseConfigured, supabase } from '../config/supabase.js';

const router = Router();

router.get('/health', async (req, res) => {
  const startTime = Date.now();
  let dbStatus = 'not_configured_memory_fallback';

  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('ui_screens').select('screen_name').limit(1);
      dbStatus = error ? `error: ${error.message}` : 'healthy';
    } catch (e) {
      dbStatus = `unreachable: ${e.message}`;
    }
  }

  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    latencyMs: Date.now() - startTime,
    database: dbStatus,
    renderKeepAlive: true
  });
});

export default router;
