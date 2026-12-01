import React, { useState } from 'react';
import { useServerUI } from './hooks/useServerUI';
import { DynamicAppBar } from './components/sdui/DynamicAppBar';
import { RenderSDUISection } from './components/sdui/ComponentRegistry';
import { executeSDUIAction } from './components/sdui/ActionHandler';
import { LoadingSpinner } from './components/common/LoadingSpinner';
import { OfflineScreen } from './components/common/OfflineScreen';
import { NativeBridge } from './utils/nativeBridge';
import { Home, Video, MessageCircle, User, Compass, Gift, Star, Plus, X, RefreshCw } from 'lucide-react';

const navIconMap = {
  home: Home,
  video: Video,
  'message-circle': MessageCircle,
  user: User,
  compass: Compass,
  gift: Gift,
  star: Star,
  plus: Plus
};

const defaultNavigation = [
  { id: 'home', label: 'Home', icon: 'home', action: 'SWITCH_TAB', target: 'home' },
  { id: 'live', label: 'Live', icon: 'video', action: 'SWITCH_TAB', target: 'live' },
  { id: 'broadcast', label: 'LIVE', icon: 'plus', isCenterCta: true, action: 'NATIVE_TOAST', target: 'Opening Live Broadcaster...' },
  { id: 'chat', label: 'Chat', icon: 'message-circle', action: 'SWITCH_TAB', target: 'chat' },
  { id: 'profile', label: 'Profile', icon: 'user', action: 'SWITCH_TAB', target: 'profile' }
];

export default function App() {
  const { config, loading, error, refresh } = useServerUI('home');
  const [activeTab, setActiveTab] = useState('home');
  const [modalData, setModalData] = useState(null);

  if (loading && !config) {
    return <LoadingSpinner />;
  }

  if (error && !config) {
    return <OfflineScreen onRetry={refresh} message={error} />;
  }

  const theme = config?.theme || {
    primaryColor: '#FF2E93',
    secondaryColor: '#7928CA',
    backgroundColor: '#0B0F19',
    surfaceColor: '#161F30',
    textColor: '#F9FAFB'
  };

  const navItems = Array.isArray(config?.navigation) && config.navigation.length > 0
    ? config.navigation
    : defaultNavigation;

  const handleNavClick = (nav) => {
    NativeBridge.vibrate(15);
    if (nav.action === 'SWITCH_TAB') {
      const targetTab = nav.target || nav.id;
      setActiveTab(targetTab);
      if (targetTab !== 'home') {
        NativeBridge.showToast(`${nav.label} section selected`);
      }
    } else {
      executeSDUIAction(nav, setModalData);
    }
  };

  return (
    <div
      style={{ backgroundColor: theme.backgroundColor, color: theme.textColor, minHeight: '100vh' }}
      className="pb-20 max-w-md mx-auto relative shadow-2xl overflow-x-hidden"
    >
      {/* 1. Dynamic Server-Controlled AppBar */}
      <DynamicAppBar appBar={config?.appBar} theme={theme} />

      {/* 2. Dynamic Server-Controlled Sections */}
      <main className="space-y-1">
        {config?.sections?.map((section) => (
          <RenderSDUISection
            key={section.id}
            section={section}
            theme={theme}
            onModalOpen={setModalData}
          />
        ))}

        {/* Quick Sync Bar */}
        <div className="px-4 pt-2 pb-4 flex justify-center">
          <button
            onClick={() => {
              NativeBridge.vibrate(20);
              refresh();
            }}
            className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 active:scale-95 transition"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync Latest Layout</span>
          </button>
        </div>
      </main>

      {/* 3. Server-Controlled Bottom Navigation Bar */}
      <nav
        style={{ backgroundColor: theme.surfaceColor, borderColor: 'rgba(255,255,255,0.06)' }}
        className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-40 border-t flex items-center justify-around py-2 px-3 backdrop-blur-lg"
      >
        {navItems.map((nav) => {
          if (nav.isCenterCta) {
            return (
              <button
                key={nav.id}
                onClick={() => handleNavClick(nav)}
                style={{ background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})` }}
                className="w-12 h-12 -mt-5 rounded-full flex items-center justify-center text-white shadow-lg shadow-pink-500/40 active:scale-90 transition-transform"
              >
                <span className="text-xs font-black tracking-tighter">{nav.label || 'LIVE'}</span>
              </button>
            );
          }

          const IconComp = navIconMap[nav.icon] || Home;
          const isActive = activeTab === (nav.target || nav.id);

          return (
            <button
              key={nav.id}
              onClick={() => handleNavClick(nav)}
              style={{ color: isActive ? theme.primaryColor : '#94A3B8' }}
              className={`flex flex-col items-center gap-0.5 transition ${isActive ? 'font-bold' : ''}`}
            >
              <IconComp className="w-5 h-5" />
              <span className="text-[10px]">{nav.label}</span>
            </button>
          );
        })}
      </nav>

      {/* 4. Server-Controlled Modal Popup */}
      {modalData && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div
            style={{ backgroundColor: theme.surfaceColor }}
            className="w-full max-w-xs rounded-2xl p-5 border border-white/10 shadow-2xl relative"
          >
            <button
              onClick={() => setModalData(null)}
              className="absolute top-3 right-3 p-1 rounded-full bg-white/10 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-bold text-white mb-2">{modalData.title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">{modalData.content}</p>
            <button
              onClick={() => setModalData(null)}
              style={{ backgroundColor: theme.primaryColor }}
              className="w-full py-2 rounded-xl text-white text-xs font-bold shadow"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
