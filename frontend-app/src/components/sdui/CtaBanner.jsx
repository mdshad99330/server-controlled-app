import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { executeSDUIAction } from './ActionHandler';

export const CtaBanner = ({ title, subtitle, buttonText, action, target, theme, onModalOpen }) => {
  return (
    <div className="mx-3 my-4 p-4 rounded-2xl relative overflow-hidden shadow-xl border border-pink-500/20"
      style={{
        background: `linear-gradient(135deg, ${theme?.primaryColor || '#FF2E93'}25, ${theme?.secondaryColor || '#7928CA'}40)`
      }}
    >
      <div className="flex items-center justify-between">
        <div className="max-w-[70%]">
          <div className="flex items-center gap-1.5 text-pink-400 text-xs font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Special Invitation</span>
          </div>
          <h3 className="text-white text-sm font-black leading-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[11px] text-slate-300 mt-1 leading-snug">
              {subtitle}
            </p>
          )}
        </div>

        <button
          onClick={() => executeSDUIAction({ action, target, title }, onModalOpen)}
          style={{ backgroundColor: theme?.primaryColor || '#FF2E93' }}
          className="px-3.5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shadow-lg active:scale-95 transition"
        >
          <span>{buttonText || 'Join'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
