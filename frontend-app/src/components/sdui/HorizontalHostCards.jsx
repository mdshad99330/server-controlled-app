import React from 'react';
import { Radio, Flame } from 'lucide-react';
import { executeSDUIAction } from './ActionHandler';

export const HorizontalHostCards = ({ title, subtitle, items = [], theme, onModalOpen }) => {
  if (!items.length) return null;

  return (
    <div className="my-3 px-3">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-2 px-1">
        <div>
          <h2 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] text-slate-400">{subtitle}</p>
          )}
        </div>
        <span 
          style={{ color: theme?.primaryColor || '#FF2E93' }}
          className="text-xs font-semibold cursor-pointer active:opacity-75"
        >
          See All &rarr;
        </span>
      </div>

      {/* Horizontal Cards Scroll */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
        {items.map((host, idx) => (
          <div
            key={host.id || idx}
            onClick={() => executeSDUIAction(host, onModalOpen)}
            className="w-28 shrink-0 rounded-2xl overflow-hidden relative cursor-pointer group active:scale-95 transition-all shadow-md"
            style={{ backgroundColor: theme?.surfaceColor || '#161F30' }}
          >
            <div className="relative aspect-[3/4] w-full">
              <img 
                src={host.avatar} 
                alt={host.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              
              {/* Live Badge */}
              <div className="absolute top-1.5 left-1.5 flex items-center gap-1 bg-red-600/90 text-[8px] font-black uppercase text-white px-1.5 py-0.5 rounded-full shadow">
                <Radio className="w-2.5 h-2.5 animate-pulse" />
                <span>{host.badge || 'LIVE'}</span>
              </div>

              {/* Host Info */}
              <div className="absolute bottom-2 left-2 right-2">
                <p className="text-white text-xs font-bold truncate leading-tight">
                  {host.name}
                </p>
                {host.tag && (
                  <p className="text-[9px] text-pink-300 truncate mt-0.5">
                    {host.tag}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
