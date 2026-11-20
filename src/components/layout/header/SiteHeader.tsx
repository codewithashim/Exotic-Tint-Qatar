'use client';

import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { BrandLogo, BrandWordmark } from '@/components/ui/BrandLockup';
import SiteLink from '@/components/ui/SiteLink';
import { HOME_SECTIONS, PRIMARY_NAV, ROUTES, getActivePage, type PageKey } from '@/config/routes';
import { useBookingSelection } from '@/features/booking';
import { useI18n } from '@/i18n/I18nProvider';
import { useSiteNavigation } from '@/hooks/use-site-navigation';
import { MOTION_QUERIES, ScrollTrigger, gsap, useGSAP } from '@/lib/gsap';
import DesktopNav from './DesktopNav';
import HeaderActions from './HeaderActions';
import HeaderUtilityBar from './HeaderUtilityBar';
import MobileNavDrawer from './MobileNavDrawer';
import ServicesMegaMenu from './ServicesMegaMenu';

/**
 * Sticky site header: utility strip, brand, desktop nav + mega menu, mobile drawer.
 *
 * Scroll-linked compaction: after ~80px the whole header slides up by the utility strip's height
 * (transform only — no height animation) and gains a stronger glass/blur treatment.
 */
export default function SiteHeader() {
  const pathname = usePathname();
  const activePage = getActivePage(pathname);
  const nav = useSiteNavigation();
  const { t, locale } = useI18n();
  const { setService, setArea } = useBookingSelection();
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const utilityRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const header = headerRef.current;
      if (!header) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES, (ctx) => {
        const { reduce } = ctx.conditions as { reduce: boolean };
        const trigger = ScrollTrigger.create({
          start: 80,
          end: 'max',
          onToggle: ({ isActive }) => {
            header.classList.toggle('is-scrolled', isActive);
            const offset = isActive ? -(utilityRef.current?.offsetHeight ?? 0) : 0;
            gsap.to(header, { y: offset, duration: reduce ? 0 : 0.45, ease: 'power3.out' });
          },
        });
        return () => trigger.kill();
      });
      return () => mm.revert();
    },
    { scope: headerRef, dependencies: [locale] }
  );

  const closeMenus = () => {
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
  };

  /** Wraps a navigation action so any open menu closes first. */
  const closeMenusThen =
    <A extends unknown[]>(action: (...args: A) => void) =>
    (...args: A) => {
      setMegaMenuOpen(false);
      setMobileMenuOpen(false);
      action(...args);
    };

  const goToPage = closeMenusThen((page: PageKey) => {
    const item = PRIMARY_NAV.find((n) => n.key === page);
    if (item) nav.navigate(item.href);
  });

  return (
    <header
      ref={headerRef}
      onMouseLeave={() => setMegaMenuOpen(false)}
      className="site-header sticky top-0 z-50 bg-page/80 backdrop-blur-xl border-b border-fg/[0.08] will-change-transform"
    >
      <div ref={utilityRef}>
        <HeaderUtilityBar />
      </div>

      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-6">
        <SiteLink
          href={ROUTES.home}
          onNavigate={closeMenus}
          className="flex items-center gap-2.5 sm:gap-3 shrink-0 group cursor-pointer text-start"
        >
          <BrandLogo
            alt={t.common.logoAlt}
            className="w-10 h-10 group-hover:rotate-[-6deg] transition-transform duration-300"
          />
          <div className="min-w-0 hidden min-[380px]:block">
            <BrandWordmark className="font-display font-extrabold text-[15px] sm:text-lg leading-none tracking-tight text-fg block" />
            <span className="text-[10px] sm:text-[11px] font-medium text-fg-muted block mt-1 truncate max-w-[10rem] xl:max-w-none">
              {t.common.brandTagline}
            </span>
          </div>
        </SiteLink>

        <DesktopNav
          activePage={activePage}
          megaMenuOpen={megaMenuOpen}
          onOpenMegaMenu={() => setMegaMenuOpen(true)}
          onToggleMegaMenu={() => setMegaMenuOpen((prev) => !prev)}
          onNavigate={closeMenus}
        />

        <HeaderActions
          onBookNow={() => goToPage('contact')}
          mobileMenuOpen={mobileMenuOpen}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        />
      </div>

      {megaMenuOpen && (
        <ServicesMegaMenu
          onNavigate={closeMenus}
          onQuickBook={closeMenusThen((serviceId: string) => {
            setService(serviceId);
            nav.goToHomeSection(HOME_SECTIONS.booking);
          })}
          onPickArea={(area) => {
            setArea(area);
            goToPage('contact');
          }}
        />
      )}

      {mobileMenuOpen && <MobileNavDrawer activePage={activePage} onNavigate={closeMenus} />}
    </header>
  );
}
