import React from 'react';
import { Search, Bell, Sparkles } from 'lucide-react';
import { NativeBridge } from '../../utils/nativeBridge';

export const DynamicAppBar = ({ appBar, theme }) => {
  if (!appBar) return null;

  return (
    <header 
      style={{ 
        backgroundColor: theme?.surfaceColor || '#161F30',
        borderColor: 'rgba(255,255,255,0.08)'
      }}
      className="sticky top-0 z-30 px-4 py-3 flex items-center justify-between border-b backdrop-blur-md"
    >
      <div className="flex items-center gap-2">
        <div 
          style={{ background: `linear-gradient(135deg, ${theme?.primaryColor || '#FF2E93'}, ${theme?.secondaryColor || '#7928CA'})` }}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-md"
        >
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <h1 className="text-base font-black tracking-wider uppercase" style={{ color: theme?.textColor || '#FFF' }}>
            {appBar.title || 'Live App'}
          </h1>
          {appBar.subtitle && (
            <p className="text-[10px] text-pink-400 font-medium tracking-wide">
              {appBar.subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {appBar.showSearch && (
          <button 
            onClick={() => NativeBridge.showToast('Search tapped')}
            className="p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition active:scale-95"
          >
            <Search className="w-4 h-4" />
          </button>
        )}
        {appBar.showNotifications && (
          <button 
            onClick={() => NativeBridge.showToast('No new notifications')}
            className="p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 relative transition active:scale-95"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-pink-500 rounded-full animate-ping" />
          </button>
        )}
      </div>
    </header>
  );
};
