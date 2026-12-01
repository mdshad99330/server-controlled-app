import React from 'react';
import { BannerCarousel } from './BannerCarousel';
import { QuickGrid } from './QuickGrid';
import { HorizontalHostCards } from './HorizontalHostCards';
import { NoticeBar } from './NoticeBar';
import { CtaBanner } from './CtaBanner';

export const ComponentRegistry = {
  carousel: BannerCarousel,
  grid: QuickGrid,
  horizontal_cards: HorizontalHostCards,
  notice_bar: NoticeBar,
  cta_banner: CtaBanner
};

export const RenderSDUISection = ({ section, theme, onModalOpen }) => {
  if (!section || !section.type) return null;

  const Component = ComponentRegistry[section.type];
  if (!Component) {
    console.warn(`[SDUI] Unsupported component type: '${section.type}'. Skipping.`);
    return null;
  }

  return <Component {...section} theme={theme} onModalOpen={onModalOpen} />;
};
