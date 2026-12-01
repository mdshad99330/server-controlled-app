import React from 'react';
import { 
  Video, 
  Users, 
  Trophy, 
  CreditCard, 
  Flame, 
  Star, 
  Gift, 
  Settings,
  Sparkles 
} from 'lucide-react';
import { executeSDUIAction } from './ActionHandler';

const iconMap = {
  video: Video,
  users: Users,
  trophy: Trophy,
  'credit-card': CreditCard,
  flame: Flame,
  star: Star,
  gift: Gift,
  settings: Settings
};

export const QuickGrid = ({ items = [], columns = 4, theme, onModalOpen }) => {
  if (!items.length) return null;

  return (
    <div className="px-3 my-3">
      <div 
        className="grid gap-2 p-3 rounded-2xl border"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          backgroundColor: theme?.surfaceColor || '#161F30',
          borderColor: 'rgba(255,255,255,0.05)'
        }}
      >
        {items.map((btn, idx) => {
          const IconComp = iconMap[btn.icon] || Sparkles;
          const iconColor = btn.color || theme?.primaryColor || '#FF2E93';

          return (
            <button
              key={btn.id || idx}
              onClick={() => executeSDUIAction(btn, onModalOpen)}
              className="flex flex-col items-center justify-center p-2 rounded-xl transition-transform active:scale-90 hover:bg-white/5"
            >
              <div 
                className="w-11 h-11 rounded-2xl flex items-center justify-center mb-1.5 shadow-md relative"
                style={{ 
                  backgroundColor: `${iconColor}22`,
                  border: `1px solid ${iconColor}44`
                }}
              >
                <IconComp className="w-5 h-5" style={{ color: iconColor }} />
              </div>
              <span className="text-[11px] font-medium text-slate-200 truncate w-full text-center">
                {btn.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
