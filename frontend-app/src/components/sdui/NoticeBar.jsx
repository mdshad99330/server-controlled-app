import React from 'react';
import { Megaphone, ChevronRight } from 'lucide-react';
import { executeSDUIAction } from './ActionHandler';

export const NoticeBar = ({ title, message, action, target, theme, onModalOpen }) => {
  return (
    <div 
      onClick={() => executeSDUIAction({ action, target, title }, onModalOpen)}
      className="mx-3 my-2 px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500/15 to-pink-500/10 border border-amber-500/30 flex items-center justify-between cursor-pointer active:opacity-80 transition"
    >
      <div className="flex items-center gap-2 overflow-hidden">
        <Megaphone className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
        <div className="truncate">
          <span className="text-xs font-semibold text-amber-300 mr-2">{title}:</span>
          <span className="text-xs text-slate-300">{message}</span>
        </div>
      </div>
      <ChevronRight className="w-4 h-4 text-amber-400 shrink-0" />
    </div>
  );
};
