import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  RotateCcw, 
  Plus, 
  Trash2, 
  Smartphone, 
  Palette, 
  Image, 
  Grid, 
  Code, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const ADMIN_SECRET = 'admin_master_access_key_9988';

export default function App() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('visual'); // 'visual', 'json', 'preview'
  const [statusMsg, setStatusMsg] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [jsonText, setJsonText] = useState('');

  // Fetch current live layout from backend
  const fetchLayout = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/config/screen/home`);
      const data = await res.json();
      if (data.success && data.config) {
        setConfig(data.config);
        setJsonText(JSON.stringify(data.config, null, 2));
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setStatusMsg({ type: 'error', text: 'Could not connect to backend. Is it running on port 5000?' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLayout();
  }, []);

  // Publish changes to backend API
  const publishChanges = async (payloadToSave) => {
    const dataToSend = payloadToSave || config;
    setPublishing(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/screen/home`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': ADMIN_SECRET
        },
        body: JSON.stringify(dataToSend)
      });
      const result = await res.json();
      if (result.success) {
        setStatusMsg({ type: 'success', text: '🎉 Changes published live! All mobile users will see this immediately.' });
        setConfig(result.config);
        setJsonText(JSON.stringify(result.config, null, 2));
      } else {
        throw new Error(result.message);
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: `Publish failed: ${err.message}` });
    } finally {
      setPublishing(false);
    }
  };

  // Reset to factory defaults
  const resetDefaults = async () => {
    if (!window.confirm('Reset screen layout to default Poppo template?')) return;
    setPublishing(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/screen/home/reset`, {
        method: 'POST',
        headers: { 'x-admin-secret': ADMIN_SECRET }
      });
      const result = await res.json();
      if (result.success) {
        setConfig(result.config);
        setJsonText(JSON.stringify(result.config, null, 2));
        setStatusMsg({ type: 'success', text: 'Layout reset to defaults.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setPublishing(false);
    }
  };

  // Update theme colors
  const updateTheme = (key, value) => {
    setConfig((prev) => {
      const updated = {
        ...prev,
        theme: { ...prev.theme, [key]: value }
      };
      setJsonText(JSON.stringify(updated, null, 2));
      return updated;
    });
  };

  // Add new Banner
  const addBanner = () => {
    setConfig((prev) => {
      const sections = [...prev.sections];
      const carouselIdx = sections.findIndex((s) => s.type === 'carousel');
      if (carouselIdx !== -1) {
        const newBanner = {
          id: `banner_${Date.now()}`,
          imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
          title: 'New Event Banner',
          badge: 'NEW',
          action: 'NATIVE_TOAST',
          target: 'Banner tapped!'
        };
        sections[carouselIdx].items = [...sections[carouselIdx].items, newBanner];
      }
      const updated = { ...prev, sections };
      setJsonText(JSON.stringify(updated, null, 2));
      return updated;
    });
  };

  // Remove banner
  const removeBanner = (bannerId) => {
    setConfig((prev) => {
      const sections = prev.sections.map((sec) => {
        if (sec.type === 'carousel') {
          return { ...sec, items: sec.items.filter((item) => item.id !== bannerId) };
        }
        return sec;
      });
      const updated = { ...prev, sections };
      setJsonText(JSON.stringify(updated, null, 2));
      return updated;
    });
  };

  // Sync raw JSON editor changes
  const handleJsonChange = (e) => {
    const text = e.target.value;
    setJsonText(text);
    try {
      const parsed = JSON.parse(text);
      setConfig(parsed);
      setStatusMsg(null);
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Invalid JSON syntax: ' + err.message });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400">
        Loading Admin CMS...
      </div>
    );
  }

  const carouselSection = config?.sections?.find((s) => s.type === 'carousel');
  const gridSection = config?.sections?.find((s) => s.type === 'grid');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/80 px-6 py-4 flex items-center justify-between sticky top-0 z-30 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-pink-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight">SDUI Mobile Admin CMS</h1>
            <p className="text-xs text-slate-400">Server-Controlled Layout Publisher</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={resetDefaults}
            disabled={publishing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs text-slate-300 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            onClick={() => publishChanges()}
            disabled={publishing}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white text-xs font-bold shadow-lg shadow-pink-500/25 active:scale-95 transition"
          >
            <Send className="w-4 h-4" />
            <span>{publishing ? 'Publishing...' : 'Publish to Live App'}</span>
          </button>
        </div>
      </header>

      {/* Status Notifications */}
      {statusMsg && (
        <div className={`px-6 py-2.5 flex items-center gap-2 text-xs font-medium ${
          statusMsg.type === 'success' ? 'bg-emerald-950/80 border-b border-emerald-800 text-emerald-300' : 'bg-red-950/80 border-b border-red-800 text-red-300'
        }`}>
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Mode Tabs */}
      <div className="px-6 py-3 border-b border-slate-800 flex gap-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('visual')}
          className={`flex items-center gap-2 pb-2 border-b-2 transition ${
            activeTab === 'visual' ? 'border-pink-500 text-pink-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>Visual Layout Editor</span>
        </button>

        <button
          onClick={() => setActiveTab('json')}
          className={`flex items-center gap-2 pb-2 border-b-2 transition ${
            activeTab === 'json' ? 'border-pink-500 text-pink-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Code className="w-4 h-4" />
          <span>Raw JSON Schema</span>
        </button>
      </div>

      {/* Main Workspace Layout */}
      <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto w-full">
        {/* Left Column: Visual Editor or JSON */}
        <div className="lg:col-span-7 space-y-6">
          {activeTab === 'visual' ? (
            <>
              {/* 1. Theme Color Settings */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                <h2 className="text-sm font-bold flex items-center gap-2 text-white mb-4">
                  <Palette className="w-4 h-4 text-pink-400" />
                  <span>Dynamic Theme Colors</span>
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Primary Color</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="color" 
                        value={config?.theme?.primaryColor || '#FF2E93'} 
                        onChange={(e) => updateTheme('primaryColor', e.target.value)}
                        className="w-8 h-8 rounded border-0 cursor-pointer bg-transparent"
                      />
                      <span className="font-mono text-slate-300">{config?.theme?.primaryColor}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Secondary Color</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="color" 
                        value={config?.theme?.secondaryColor || '#7928CA'} 
                        onChange={(e) => updateTheme('secondaryColor', e.target.value)}
                        className="w-8 h-8 rounded border-0 cursor-pointer bg-transparent"
                      />
                      <span className="font-mono text-slate-300">{config?.theme?.secondaryColor}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Background Color</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="color" 
                        value={config?.theme?.backgroundColor || '#0B0F19'} 
                        onChange={(e) => updateTheme('backgroundColor', e.target.value)}
                        className="w-8 h-8 rounded border-0 cursor-pointer bg-transparent"
                      />
                      <span className="font-mono text-slate-300">{config?.theme?.backgroundColor}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Hero Banners Manager */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold flex items-center gap-2 text-white">
                    <Image className="w-4 h-4 text-pink-400" />
                    <span>Hero Carousel Banners ({carouselSection?.items?.length || 0})</span>
                  </h2>
                  <button
                    onClick={addBanner}
                    className="flex items-center gap-1.5 px-3 py-1 bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 rounded-lg text-xs font-semibold border border-pink-500/30 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Banner</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {carouselSection?.items?.map((item, idx) => (
                    <div key={item.id || idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3">
                      <img src={item.imageUrl} alt="preview" className="w-16 h-10 object-cover rounded-lg shrink-0 border border-slate-800" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{item.title}</p>
                        <p className="text-[10px] text-slate-400 truncate">Badge: {item.badge || 'None'} | Action: {item.action}</p>
                      </div>
                      <button
                        onClick={() => removeBanner(item.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Quick Actions Manager */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                <h2 className="text-sm font-bold flex items-center gap-2 text-white mb-4">
                  <Grid className="w-4 h-4 text-pink-400" />
                  <span>Quick Action Buttons ({gridSection?.items?.length || 0})</span>
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {gridSection?.items?.map((item, idx) => (
                    <div key={item.id || idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                      <p className="text-xs font-bold text-slate-200">{item.title}</p>
                      <p className="text-[10px] text-pink-400 mt-0.5">Icon: {item.icon}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Raw JSON Editor */
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <h2 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Code className="w-4 h-4 text-pink-400" />
                <span>Raw JSON Layout Config</span>
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                You can directly edit the schema below. Any valid changes are live-previewed instantly.
              </p>
              <textarea
                value={jsonText}
                onChange={handleJsonChange}
                rows={22}
                className="w-full font-mono text-xs bg-slate-950 text-pink-300 p-4 rounded-xl border border-slate-800 focus:outline-none focus:border-pink-500"
              />
            </div>
          )}
        </div>

        {/* Right Column: Live Mobile App Phone Simulator */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            <Smartphone className="w-4 h-4 text-pink-400" />
            <span>Live Mobile Simulator Preview</span>
          </div>

          {/* Smartphone Frame */}
          <div 
            style={{ backgroundColor: config?.theme?.backgroundColor || '#0B0F19' }}
            className="w-full max-w-[340px] aspect-[9/18] rounded-[40px] border-4 border-slate-800 shadow-2xl overflow-hidden flex flex-col relative"
          >
            {/* Phone Notch */}
            <div className="w-32 h-4 bg-slate-800 rounded-b-xl mx-auto absolute top-0 left-0 right-0 z-50 flex items-center justify-center">
              <div className="w-10 h-1 bg-slate-700 rounded-full" />
            </div>

            {/* Mobile App Bar */}
            <div 
              style={{ backgroundColor: config?.theme?.surfaceColor || '#161F30' }}
              className="pt-6 pb-2.5 px-4 flex items-center justify-between border-b border-white/5"
            >
              <span className="text-xs font-black tracking-wider uppercase text-white">
                {config?.appBar?.title || 'LIVE APP'}
              </span>
              <span className="text-[10px] text-pink-400 font-bold">SDUI v{config?.version || '1.0'}</span>
            </div>

            {/* Simulated Content Area */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-3">
              {/* Carousel preview */}
              {carouselSection?.items?.[0] && (
                <div className="w-full h-32 rounded-xl overflow-hidden relative shadow">
                  <img src={carouselSection.items[0].imageUrl} alt="banner" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-2">
                    <p className="text-white text-xs font-bold">{carouselSection.items[0].title}</p>
                  </div>
                </div>
              )}

              {/* Grid Preview */}
              <div 
                style={{ backgroundColor: config?.theme?.surfaceColor || '#161F30' }}
                className="grid grid-cols-4 gap-2 p-2.5 rounded-xl border border-white/5"
              >
                {gridSection?.items?.map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-lg bg-pink-500/20 flex items-center justify-center text-[10px] font-bold text-pink-400 mb-1">
                      {item.icon?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-[9px] text-slate-300 truncate w-full text-center">{item.title}</span>
                  </div>
                ))}
              </div>

              {/* Live Hosts Teaser */}
              <div className="pt-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Top Streamers</p>
                <div className="flex gap-2">
                  {[1, 2, 3].map((_, idx) => (
                    <div key={idx} className="w-20 h-24 rounded-xl bg-slate-900 border border-white/5 flex flex-col items-center justify-center">
                      <div className="w-9 h-9 rounded-full bg-pink-500/30 mb-1 animate-pulse" />
                      <span className="text-[8px] text-slate-300">Host #{idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Bar Simulator */}
            <div 
              style={{ backgroundColor: config?.theme?.surfaceColor || '#161F30' }}
              className="py-2.5 px-6 border-t border-white/5 flex justify-between items-center text-[9px] text-slate-400"
            >
              <span className="text-pink-500 font-bold">Home</span>
              <span>Live</span>
              <div className="w-7 h-7 rounded-full bg-pink-500 flex items-center justify-center text-white font-black text-[9px]">
                ●
              </div>
              <span>Chat</span>
              <span>Profile</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
