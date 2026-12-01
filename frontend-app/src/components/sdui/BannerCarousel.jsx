import React, { useState, useEffect, useRef } from 'react';
import { executeSDUIAction } from './ActionHandler';

export const BannerCarousel = ({ items = [], autoplay = true, intervalMs = 4000, theme, onModalOpen }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!autoplay || items.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % items.length;
        if (scrollRef.current) {
          const width = scrollRef.current.offsetWidth;
          scrollRef.current.scrollTo({ left: width * next, behavior: 'smooth' });
        }
        return next;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [autoplay, intervalMs, items.length]);

  if (!items.length) return null;

  return (
    <div className="relative my-2 px-3">
      <div 
        ref={scrollRef}
        className="flex overflow-x-auto snap-x snap-mandatory rounded-2xl no-scrollbar shadow-lg"
        style={{ scrollBehavior: 'smooth' }}
      >
        {items.map((item, idx) => (
          <div 
            key={item.id || idx}
            onClick={() => executeSDUIAction(item, onModalOpen)}
            className="w-full shrink-0 snap-center relative aspect-[21/9] cursor-pointer group overflow-hidden"
          >
            <img 
              src={item.imageUrl} 
              alt={item.title || 'Banner'}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-3">
              {item.badge && (
                <span 
                  style={{ backgroundColor: theme?.primaryColor || '#FF2E93' }}
                  className="self-start text-[9px] font-bold uppercase tracking-wider text-white px-2 py-0.5 rounded-full mb-1 shadow"
                >
                  {item.badge}
                </span>
              )}
              {item.title && (
                <h3 className="text-white text-sm font-bold truncate drop-shadow">
                  {item.title}
                </h3>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Dots */}
      {items.length > 1 && (
        <div className="flex justify-center gap-1.5 mt-2">
          {items.map((_, idx) => (
            <div 
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentIndex 
                  ? 'w-5 bg-pink-500' 
                  : 'w-1.5 bg-slate-600'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
