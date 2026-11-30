import React, { useState } from 'react';
import { useServerUI } from './hooks/useServerUI';
import { DynamicAppBar } from './components/sdui/DynamicAppBar';
import { RenderSDUISection } from './components/sdui/ComponentRegistry';
import { LoadingSpinner } from './components/common/LoadingSpinner';
import { OfflineScreen } from './components/common/OfflineScreen';
import { NativeBridge } from './utils/nativeBridge';
import { Home, Video, MessageCircle, User, X } from 'lucide-react';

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

  return (
    <div 
      style={{ backgroundColor: theme.backgroundColor, minHeight: '100vh' }}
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
          />
        ))}
      </main>

      {/* 3. Bottom Navigation Bar */}
      <nav 
        style={{ backgroundColor: theme.surfaceColor, borderColor: 'rgba(255,255,255,0.06)' }}
        className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-40 border-t flex items-center justify-around py-2 px-3 backdrop-blur-lg"
      >
        <button 
          onClick={() => { setActiveTab('home'); NativeBridge.vibrate(15); }}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'home' ? 'text-pink-500 font-bold' : 'text-slate-400'}`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px]">Home</span>
        </button>

        <button 
          onClick={() => { setActiveTab('live'); NativeBridge.showToast('Live stream lounge'); }}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'live' ? 'text-pink-500 font-bold' : 'text-slate-400'}`}
        >
          <Video className="w-5 h-5" />
          <span className="text-[10px]">Live</span>
        </button>

        {/* Center Floating Live Cam Button */}
        <button 
          onClick={() => NativeBridge.showToast('Opening Live Broadcaster...')}
          style={{ background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})` }}
          className="w-12 h-12 -mt-5 rounded-full flex items-center justify-center text-white shadow-lg shadow-pink-500/40 active:scale-90 transition-transform"
        >
          <span className="text-xs font-black tracking-tighter">LIVE</span>
        </button>

        <button 
          onClick={() => { setActiveTab('chat'); NativeBridge.showToast('Messages & Party Chats'); }}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'chat' ? 'text-pink-500 font-bold' : 'text-slate-400'}`}
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-[10px]">Chat</span>
        </button>

        <button 
          onClick={() => { setActiveTab('profile'); NativeBridge.showToast('My Profile & Coins'); }}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'profile' ? 'text-pink-500 font-bold' : 'text-slate-400'}`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px]">Profile</span>
        </button>
      </nav>

      {/* 4. Server-Controlled Modal Popup */}
      {modalData && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div 
            style={{ backgroundColor: theme.surfaceColor }}
            className="w-full max-w-xs rounded-2xl p-5 border border-white/10 shadow-2xl relative animate-in fade-in zoom-in-95"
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
