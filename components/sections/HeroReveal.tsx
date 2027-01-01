'use client';

import ScrollGradientReveal from '@/components/ui/scroll-gradient-reveal';

/**
 * Between the PrismaHero and the shelf: a pinned scroll transition. The screen
 * starts on the obsidian the hero sits on, a bone-coloured hill rises from the
 * bottom as you scroll, and it settles back to obsidian where the shelf begins.
 */
export function HeroReveal() {
  return (
    <ScrollGradientReveal
      label="Scroll transition into the shelf"
      beforeColor="#050505"
      gradient={['#2a2820', '#9c9a85', '#f5f4e3', '#e1e0cc', '#3d3b31']}
      afterColor="#050505"
      scrollLength={2.5}
      waveHeight={0.6}
      waveWidth={0.28}
      wavePosition={0.5}
      softness={0.4}
      grain={4}
      smoothness={0.12}
      beforeText="Keep scrolling"
      beforeText2="the shelf is rising"
      beforeTextColor="#e1e0cc"
      beforeTextColor2="rgba(225, 224, 204, 0.45)"
      beforePosition="center"
      afterText="The shelf."
      afterText2="Six products, built to be kept."
      afterTextColor="#e1e0cc"
      afterTextColor2="rgba(225, 224, 204, 0.5)"
      afterPosition="center"
      fontSize={64}
      tabletFontSize={48}
      phoneFontSize={34}
      fontWeight={500}
      letterSpacing="-0.05em"
      lineHeight={1.02}
    />
  );
}
