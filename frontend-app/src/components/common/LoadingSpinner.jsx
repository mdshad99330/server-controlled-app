import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B0F19] text-center p-4">
      <Loader2 className="w-9 h-9 text-pink-500 animate-spin mb-3" />
      <p className="text-xs text-slate-400 font-medium tracking-wide animate-pulse">
        Fetching live server configuration...
      </p>
    </div>
  );
};
