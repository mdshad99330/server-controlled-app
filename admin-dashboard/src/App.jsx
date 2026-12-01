import React, { useState, useEffect, useCallback } from 'react';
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
  AlertCircle,
  Lock,
  LogOut,
  Users,
  Navigation,
  Layers
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const TOKEN_STORAGE_KEY = 'sdui_admin_jwt_token';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [adminUser, setAdminUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('admin@app.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [config, setConfig] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('visual'); // 'visual', 'navigation', 'users', 'json'
  const [statusMsg, setStatusMsg] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [jsonText, setJsonText] = useState('');

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setAdminUser(null);
    setStatusMsg(null);
  }, []);

  const authHeaders = useCallback(() => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  }), [token]);

  const fetchLayout = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [meRes, layoutRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/auth/me`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE}/api/v1/config/screen/home`)
      ]);

      if (meRes.status === 401 || meRes.status === 403) {
        handleLogout();
        return;
      }

      const meData = await meRes.json();
      if (meData.success && meData.user?.role === 'admin') {
        setAdminUser(meData.user);
      } else {
        handleLogout();
        return;
      }

      const layoutData = await layoutRes.json();
      if (layoutData.success && layoutData.config) {
        setConfig(layoutData.config);
        setJsonText(JSON.stringify(layoutData.config, null, 2));
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: `Connection failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  }, [token, handleLogout]);

  const fetchUsers = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setUsersList(data.users || []);
    } catch {
      // Ignore silent fetch error
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchLayout();
      fetchUsers();
    }
  }, [token, fetchLayout, fetchUsers]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || 'Login failed');
      }
      if (data.user?.role !== 'admin') {
        throw new Error('Access denied: Admin account required.');
      }
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
      setAdminUser(data.user);
      setLoginPassword('');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const updateConfigState = (updater) => {
    setConfig((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      setJsonText(JSON.stringify(next, null, 2));
      return next;
    });
  };

  const publishChanges = async () => {
    if (!config) return;
    setPublishing(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/screen/home`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(config)
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        if (res.status === 401 || res.status === 403) handleLogout();
        throw new Error(result.message || 'Publish failed');
      }
      setConfig(result.config);
      setJsonText(JSON.stringify(result.config, null, 2));
      setStatusMsg({ type: 'success', text: 'Changes published live! Mobile app users will see updates immediately.' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: `Publish failed: ${err.message}` });
    } finally {
      setPublishing(false);
    }
  };

  const resetDefaults = async () => {
    if (!window.confirm('Reset screen layout to default template?')) return;
    setPublishing(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/screen/home/reset`, {
        method: 'POST',
        headers: authHeaders()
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

  const updateTheme = (key, value) => {
    updateConfigState((prev) => ({
      ...prev,
      theme: { ...prev.theme, [key]: value }
    }));
  };

  const updateAppBar = (key, value) => {
    updateConfigState((prev) => ({
      ...prev,
      appBar: { ...prev.appBar, [key]: value }
    }));
  };

  const addBanner = () => {
    updateConfigState((prev) => {
      const sections = (prev.sections || []).map((sec) => {
        if (sec.type === 'carousel') {
          return {
            ...sec,
            items: [
              ...(sec.items || []),
              {
                id: `banner_${Date.now()}`,
                imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
                title: 'New Event Banner',
                badge: 'NEW',
                action: 'NATIVE_TOAST',
                target: 'Banner tapped!'
              }
            ]
          };
        }
        return sec;
      });
      return { ...prev, sections };
    });
  };

  const updateBanner = (bannerId, field, value) => {
    updateConfigState((prev) => ({
      ...prev,
      sections: (prev.sections || []).map((sec) =>
        sec.type === 'carousel'
          ? {
              ...sec,
              items: (sec.items || []).map((item) =>
                item.id === bannerId ? { ...item, [field]: value } : item
              )
            }
          : sec
      )
    }));
  };

  const removeBanner = (bannerId) => {
    updateConfigState((prev) => ({
      ...prev,
      sections: (prev.sections || []).map((sec) =>
        sec.type === 'carousel'
          ? { ...sec, items: (sec.items || []).filter((item) => item.id !== bannerId) }
          : sec
      )
    }));
  };

  const addQuickButton = () => {
    updateConfigState((prev) => ({
      ...prev,
      sections: (prev.sections || []).map((sec) =>
        sec.type === 'grid'
          ? {
              ...sec,
              items: [
                ...(sec.items || []),
                {
                  id: `qa_${Date.now()}`,
                  title: 'Rewards',
                  icon: 'gift',
                  color: '#EC4899',
                  action: 'NATIVE_TOAST',
                  target: 'Opening Rewards!'
                }
              ]
            }
          : sec
      )
    }));
  };

  const removeQuickButton = (btnId) => {
    updateConfigState((prev) => ({
      ...prev,
      sections: (prev.sections || []).map((sec) =>
        sec.type === 'grid'
          ? { ...sec, items: (sec.items || []).filter((b) => b.id !== btnId) }
          : sec
      )
    }));
  };

  const removeSection = (sectionId) => {
    updateConfigState((prev) => ({
      ...prev,
      sections: (prev.sections || []).filter((s) => s.id !== sectionId)
    }));
  };

  const addNoticeSection = () => {
    updateConfigState((prev) => ({
      ...prev,
      sections: [
        {
          id: `notice_${Date.now()}`,
          type: 'notice_bar',
          title: 'Announcement',
          message: 'Welcome to the live server-controlled app!',
          action: 'NATIVE_TOAST',
          target: 'Announcement clicked'
        },
        ...(prev.sections || [])
      ]
    }));
  };

  const updateNavItem = (navId, field, value) => {
    updateConfigState((prev) => ({
      ...prev,
      navigation: (prev.navigation || []).map((item) =>
        item.id === navId ? { ...item, [field]: value } : item
      )
    }));
  };

  const toggleUserRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/users/${user.id}/role`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (data.success) {
        setUsersList((prev) => prev.map((u) => (u.id === user.id ? data.user : u)));
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Failed to update user role.' });
    }
  };

  const handleJsonChange = (e) => {
    const text = e.target.value;
    setJsonText(text);
    try {
      const parsed = JSON.parse(text);
      setConfig(parsed);
      setStatusMsg(null);
    } catch (err) {
      setStatusMsg({ type: 'error', text: `Invalid JSON syntax: ${err.message}` });
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white">Admin CMS Login</h1>
              <p className="text-xs text-slate-400">JWT Authenticated Server Control</p>
            </div>
          </div>

          {loginError && (
            <div className="p-2.5 rounded-lg bg-red-950/80 border border-red-800 text-red-300 text-xs">
              {loginError}
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-400 mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-pink-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Password</label>
            <input
              type="password"
              required
              placeholder="Default local: admin123"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-pink-500"
            />
          </div>

          <button
            type="submit"
            disabled={loggingIn}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-bold shadow-lg active:scale-95 transition"
          >
            {loggingIn ? 'Authenticating...' : 'Sign In to Admin CMS'}
          </button>
        </form>
      </div>
    );
  }

  if (loading && !config) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400 text-sm">
        Loading Admin CMS...
      </div>
    );
  }

  const carouselSection = config?.sections?.find((s) => s.type === 'carousel');
  const gridSection = config?.sections?.find((s) => s.type === 'grid');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <header className="border-b border-slate-800 bg-slate-900/80 px-6 py-4 flex flex-wrap gap-3 items-center justify-between sticky top-0 z-30 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-pink-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight">SDUI Mobile Admin CMS</h1>
            <p className="text-xs text-slate-400">Logged in as {adminUser?.email || 'Admin'}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetDefaults}
            disabled={publishing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs text-slate-300 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            onClick={publishChanges}
            disabled={publishing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-bold shadow-lg active:scale-95 transition"
          >
            <Send className="w-4 h-4" />
            <span>{publishing ? 'Publishing...' : 'Publish Live'}</span>
          </button>

          <button
            onClick={handleLogout}
            title="Logout"
            className="p-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-400"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {statusMsg && (
        <div className={`px-6 py-2.5 flex items-center gap-2 text-xs font-medium ${
          statusMsg.type === 'success'
            ? 'bg-emerald-950/80 border-b border-emerald-800 text-emerald-300'
            : 'bg-red-950/80 border-b border-red-800 text-red-300'
        }`}>
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="px-6 py-3 border-b border-slate-800 flex gap-5 overflow-x-auto text-xs font-semibold">
        {[
          { id: 'visual', label: 'Visual Editor', icon: Palette },
          { id: 'navigation', label: 'Navigation & Sections', icon: Navigation },
          { id: 'users', label: 'Users', icon: Users },
          { id: 'json', label: 'Raw JSON Schema', icon: Code }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-2 border-b-2 whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'border-pink-500 text-pink-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto w-full">
        <div className="lg:col-span-7 space-y-6">
          {activeTab === 'visual' && (
            <>
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                <h2 className="text-sm font-bold flex items-center gap-2 text-white">
                  <Palette className="w-4 h-4 text-pink-400" />
                  <span>Theme & AppBar</span>
                </h2>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">App Title</label>
                    <input
                      type="text"
                      value={config?.appBar?.title || ''}
                      onChange={(e) => updateAppBar('title', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Subtitle</label>
                    <input
                      type="text"
                      value={config?.appBar?.subtitle || ''}
                      onChange={(e) => updateAppBar('subtitle', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  {['primaryColor', 'secondaryColor', 'backgroundColor'].map((key) => (
                    <div key={key}>
                      <label className="block text-slate-400 mb-1 capitalize">{key.replace('Color', '')}</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={config?.theme?.[key] || '#FF2E93'}
                          onChange={(e) => updateTheme(key, e.target.value)}
                          className="w-8 h-8 rounded border-0 cursor-pointer bg-transparent"
                        />
                        <span className="font-mono text-slate-300">{config?.theme?.[key]}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold flex items-center gap-2 text-white">
                    <Image className="w-4 h-4 text-pink-400" />
                    <span>Banners ({carouselSection?.items?.length || 0})</span>
                  </h2>
                  <button
                    onClick={addBanner}
                    className="flex items-center gap-1.5 px-3 py-1 bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 rounded-lg text-xs font-semibold border border-pink-500/30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Banner</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {carouselSection?.items?.map((item, idx) => (
                    <div key={item.id || idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <div className="flex items-center gap-3">
                        <img src={item.imageUrl} alt="preview" className="w-16 h-10 object-cover rounded-lg shrink-0 border border-slate-800" />
                        <input
                          type="text"
                          value={item.title || ''}
                          onChange={(e) => updateBanner(item.id, 'title', e.target.value)}
                          placeholder="Banner Title"
                          className="flex-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-xs text-white"
                        />
                        <button onClick={() => removeBanner(item.id)} className="p-1.5 text-slate-500 hover:text-red-400">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={item.imageUrl || ''}
                        onChange={(e) => updateBanner(item.id, 'imageUrl', e.target.value)}
                        placeholder="Image URL"
                        className="w-full px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-300"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold flex items-center gap-2 text-white">
                    <Grid className="w-4 h-4 text-pink-400" />
                    <span>Quick Action Buttons ({gridSection?.items?.length || 0})</span>
                  </h2>
                  <button
                    onClick={addQuickButton}
                    className="flex items-center gap-1.5 px-3 py-1 bg-pink-500/20 text-pink-300 rounded-lg text-xs font-semibold border border-pink-500/30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Button</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {gridSection?.items?.map((item, idx) => (
                    <div key={item.id || idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center relative">
                      <button
                        onClick={() => removeQuickButton(item.id)}
                        className="absolute top-1.5 right-1.5 text-slate-600 hover:text-red-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                      <p className="text-xs font-bold text-slate-200">{item.title}</p>
                      <p className="text-[10px] text-pink-400 mt-0.5">{item.icon}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'navigation' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <h2 className="text-sm font-bold flex items-center gap-2 text-white">
                  <Navigation className="w-4 h-4 text-pink-400" />
                  <span>Bottom Navigation Items</span>
                </h2>
                {(config?.navigation || []).map((nav) => (
                  <div key={nav.id} className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                    <input
                      type="text"
                      value={nav.label}
                      onChange={(e) => updateNavItem(nav.id, 'label', e.target.value)}
                      className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-white"
                      placeholder="Label"
                    />
                    <input
                      type="text"
                      value={nav.icon}
                      onChange={(e) => updateNavItem(nav.id, 'icon', e.target.value)}
                      className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300"
                      placeholder="Icon"
                    />
                    <input
                      type="text"
                      value={nav.target || ''}
                      onChange={(e) => updateNavItem(nav.id, 'target', e.target.value)}
                      className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300"
                      placeholder="Target"
                    />
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold flex items-center gap-2 text-white">
                    <Layers className="w-4 h-4 text-pink-400" />
                    <span>Active Home Sections</span>
                  </h2>
                  <button
                    onClick={addNoticeSection}
                    className="flex items-center gap-1 px-3 py-1 bg-pink-500/20 text-pink-300 rounded-lg text-xs font-semibold border border-pink-500/30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Notice Section</span>
                  </button>
                </div>
                {(config?.sections || []).map((sec) => (
                  <div key={sec.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-white">{sec.id}</p>
                      <p className="text-[11px] text-slate-400">Type: {sec.type}</p>
                    </div>
                    <button onClick={() => removeSection(sec.id)} className="p-1.5 text-slate-500 hover:text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <h2 className="text-sm font-bold flex items-center gap-2 text-white">
                <Users className="w-4 h-4 text-pink-400" />
                <span>Registered Users ({usersList.length})</span>
              </h2>
              {usersList.map((u) => (
                <div key={u.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-white">{u.name}</p>
                    <p className="text-[11px] text-slate-400">{u.email}</p>
                  </div>
                  <button
                    onClick={() => toggleUserRole(u)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      u.role === 'admin' ? 'bg-pink-500/20 text-pink-300' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {u.role.toUpperCase()}
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'json' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <h2 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Code className="w-4 h-4 text-pink-400" />
                <span>Raw JSON Layout Config</span>
              </h2>
              <textarea
                value={jsonText}
                onChange={handleJsonChange}
                rows={22}
                className="w-full font-mono text-xs bg-slate-950 text-pink-300 p-4 rounded-xl border border-slate-800 focus:outline-none focus:border-pink-500"
              />
            </div>
          )}
        </div>

        {/* Live Mobile App Phone Simulator */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            <Smartphone className="w-4 h-4 text-pink-400" />
            <span>Live Mobile Simulator Preview</span>
          </div>

          <div
            style={{ backgroundColor: config?.theme?.backgroundColor || '#0B0F19' }}
            className="w-full max-w-[340px] aspect-[9/18] rounded-[40px] border-4 border-slate-800 shadow-2xl overflow-hidden flex flex-col relative"
          >
            <div className="w-32 h-4 bg-slate-800 rounded-b-xl mx-auto absolute top-0 left-0 right-0 z-50 flex items-center justify-center">
              <div className="w-10 h-1 bg-slate-700 rounded-full" />
            </div>

            <div
              style={{ backgroundColor: config?.theme?.surfaceColor || '#161F30' }}
              className="pt-6 pb-2.5 px-4 flex items-center justify-between border-b border-white/5"
            >
              <span className="text-xs font-black tracking-wider uppercase text-white">
                {config?.appBar?.title || 'LIVE APP'}
              </span>
              <span className="text-[10px] text-pink-400 font-bold">SDUI v{config?.version || '1.0'}</span>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {carouselSection?.items?.[0] && (
                <div className="w-full h-32 rounded-xl overflow-hidden relative shadow">
                  <img src={carouselSection.items[0].imageUrl} alt="banner" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-2">
                    <p className="text-white text-xs font-bold">{carouselSection.items[0].title}</p>
                  </div>
                </div>
              )}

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
            </div>

            <div
              style={{ backgroundColor: config?.theme?.surfaceColor || '#161F30' }}
              className="py-2.5 px-4 border-t border-white/5 flex justify-between items-center text-[9px] text-slate-400"
            >
              {(config?.navigation || []).map((nav) =>
                nav.isCenterCta ? (
                  <div
                    key={nav.id}
                    style={{ backgroundColor: config?.theme?.primaryColor || '#FF2E93' }}
                    className="w-7 h-7 rounded-full flex items-center justify-center text-white font-black text-[9px]"
                  >
                    ●
                  </div>
                ) : (
                  <span key={nav.id}>{nav.label}</span>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
