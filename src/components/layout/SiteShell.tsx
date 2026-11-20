'use client';

import { useState, type ReactNode } from 'react';
import MotionOrchestrator from '@/components/motion/MotionOrchestrator';
import { BookingSelectionProvider } from '@/features/booking';
import { useI18n } from '@/i18n/I18nProvider';
import SiteFooter from './footer/SiteFooter';
import SiteHeader from './header/SiteHeader';
import MobileTabBar from './MobileTabBar';
import WhatsAppChat from './WhatsAppChat';

/**
 * Persistent chrome around every page: header, footer, WhatsApp chat and the mobile tab bar.
 * Language and direction live on `<html lang dir>` (set by the `[lang]` layout).
 */
export default function SiteShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <BookingSelectionProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#d9f941] focus:text-[#121118] focus:font-extrabold focus:border-2 focus:border-black"
      >
        {t.common.skipToContent}
      </a>
      <div className="min-h-screen text-fg overflow-x-clip flex flex-col pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0">
        <SiteHeader />
        <main id="home" className="flex-1">
          <span id="main-content" tabIndex={-1} className="sr-only" />
          {children}
        </main>
        <SiteFooter />
        <WhatsAppChat open={chatOpen} onOpenChange={setChatOpen} />
        <MobileTabBar chatOpen={chatOpen} onToggleChat={() => setChatOpen((o) => !o)} />
      </div>
      <MotionOrchestrator />
    </BookingSelectionProvider>
  );
}
