'use client';

import dynamic from 'next/dynamic';

/*
 * Everything under the hero, code-split per section. The HTML is still server-rendered (SEO and
 * first paint are unchanged); only each section's JavaScript arrives as its own chunk, so React
 * hydrates the page in several small tasks instead of one long one that blocks input.
 * (Code splitting needs `next/dynamic` inside a Client Component — see the Next.js lazy-loading guide.)
 */
const TrustBenefitsSection = dynamic(() => import('./components/sections/TrustBenefitsSection'));
const PromoTickerRibbons = dynamic(() => import('./components/sections/PromoTickerRibbons'));
const InstagramReelsShowreel = dynamic(() => import('./components/reels/InstagramReelsShowreel'));
const HowItWorksSection = dynamic(() => import('./components/sections/HowItWorksSection'));
const SmartGlassSection = dynamic(() => import('./components/sections/SmartGlassSection'));
const SurfaceProtectionSection = dynamic(() => import('./components/sections/SurfaceProtectionSection'));
const ServiceAreasSection = dynamic(() => import('./components/sections/ServiceAreasSection'));
const QuickBookingSection = dynamic(() => import('./components/sections/QuickBookingSection'));
const ServicesBentoSection = dynamic(() => import('./components/sections/ServicesBentoSection'));
const HappyClientsSection = dynamic(() => import('./components/sections/HappyClientsSection'));

/** Home sections below the hero, top to bottom. */
export default function HomeBelowFold() {
  return (
    <>
      <TrustBenefitsSection />
      <PromoTickerRibbons />
      <InstagramReelsShowreel />
      <HowItWorksSection />
      <SmartGlassSection />
      <SurfaceProtectionSection />
      <ServiceAreasSection />
      <QuickBookingSection />
      <ServicesBentoSection />
      <HappyClientsSection />
    </>
  );
}
