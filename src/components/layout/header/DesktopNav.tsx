'use client';

import { ChevronDown } from 'lucide-react';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES, type PageKey } from '@/config/routes';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/utils';

const PILL_BASE =
  'nav-pill relative px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer';
const PILL_ACTIVE = 'bg-[#d9f941] text-[#121118]';
const PILL_IDLE = 'text-fg-dim hover:text-fg hover:bg-fg/[0.06]';

interface DesktopNavProps {
  activePage: PageKey;
  megaMenuOpen: boolean;
  onToggleMegaMenu: () => void;
  onOpenMegaMenu: () => void;
  /** Called when one of the page links is followed (closes menus). */
  onNavigate: () => void;
}

function NavLink({
  label,
  href,
  active,
  onNavigate,
}: {
  label: string;
  href: string;
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <SiteLink
      href={href}
      onNavigate={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(PILL_BASE, active ? PILL_ACTIVE : PILL_IDLE)}
    >
      {label}
    </SiteLink>
  );
}

/** Minimal glass navigation with the Services mega-menu trigger (lg+). */
export default function DesktopNav({
  activePage,
  megaMenuOpen,
  onToggleMegaMenu,
  onOpenMegaMenu,
  onNavigate,
}: DesktopNavProps) {
  const { t } = useI18n();
  const servicesActive = activePage === 'services';

  return (
    <nav
      aria-label={t.nav.primaryLabel}
      className="hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-fg/[0.04] border border-fg/10 backdrop-blur-md"
    >
      <NavLink label={t.nav.home} href={ROUTES.home} active={activePage === 'home'} onNavigate={onNavigate} />
      <NavLink label={t.nav.about} href={ROUTES.about} active={activePage === 'about'} onNavigate={onNavigate} />

      {/* Services link + mega-menu toggle */}
      <div
        onMouseEnter={onOpenMegaMenu}
        className={cn(
          'inline-flex items-center rounded-full transition-colors duration-200',
          servicesActive ? PILL_ACTIVE : megaMenuOpen ? 'bg-fg/[0.08] text-fg' : PILL_IDLE
        )}
      >
        <SiteLink
          href={ROUTES.services}
          onNavigate={onNavigate}
          aria-current={servicesActive ? 'page' : undefined}
          className="ps-3.5 pe-1 py-1.5 text-[13px] font-semibold whitespace-nowrap cursor-pointer"
        >
          {t.nav.services}
        </SiteLink>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleMegaMenu();
          }}
          aria-label={t.nav.toggleMegaMenu}
          aria-expanded={megaMenuOpen}
          className="pe-2.5 ps-0.5 py-1.5 cursor-pointer flex items-center"
        >
          <ChevronDown
            className={cn('w-3.5 h-3.5 transition-transform duration-300', megaMenuOpen && 'rotate-180')}
          />
        </button>
      </div>

      <NavLink label={t.nav.gallery} href={ROUTES.gallery} active={activePage === 'gallery'} onNavigate={onNavigate} />
      <NavLink label={t.nav.blogs} href={ROUTES.blogs} active={activePage === 'blogs'} onNavigate={onNavigate} />
      <NavLink label={t.nav.contact} href={ROUTES.contact} active={activePage === 'contact'} onNavigate={onNavigate} />
    </nav>
  );
}
