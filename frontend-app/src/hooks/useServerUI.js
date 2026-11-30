import { useState, useEffect, useCallback } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const useServerUI = (screenName = 'home') => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLayout = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/api/v1/config/screen/${screenName}`, {
        headers: { 'Accept': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.config) {
        setConfig(data.config);
        // Cache layout locally in case offline
        localStorage.setItem(`sdui_cache_${screenName}`, JSON.stringify(data.config));
      } else {
        throw new Error('Invalid config response');
      }
    } catch (err) {
      console.warn('Backend fetch failed, attempting cached layout:', err.message);
      const cached = localStorage.getItem(`sdui_cache_${screenName}`);
      if (cached) {
        try {
          setConfig(JSON.parse(cached));
        } catch {
          setError(err.message);
        }
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [screenName]);

  useEffect(() => {
    fetchLayout();
  }, [fetchLayout]);

  return { config, loading, error, refresh: fetchLayout };
};
