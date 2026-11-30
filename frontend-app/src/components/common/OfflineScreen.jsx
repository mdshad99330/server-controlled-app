import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';

export const OfflineScreen = ({ onRetry, message }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#0B0F19]">
      <div className="w-16 h-16 rounded-3xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-4 animate-pulse">
        <WifiOff className="w-8 h-8" />
      </div>
      <h2 className="text-lg font-bold text-white mb-1">Connecting to Server</h2>
      <p className="text-xs text-slate-400 max-w-xs mb-6">
        {message || 'Please check your internet connection or wake up the backend.'}
      </p>
      <button
        onClick={onRetry}
        className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-bold shadow-lg shadow-pink-500/25 active:scale-95 transition"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>Retry Connection</span>
      </button>
    </div>
  );
};
