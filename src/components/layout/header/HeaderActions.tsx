'use client';

import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { useI18n } from '@/i18n/I18nProvider';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';

interface HeaderActionsProps {
  onBookNow: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

/**
 * End side of the header, kept deliberately small: language + theme toggles and one primary CTA.
 * The phone number lives in the utility strip (md+) and as an icon button on phones.
 */
export default function HeaderActions({ onBookNow, mobileMenuOpen, onToggleMobileMenu }: HeaderActionsProps) {
  const { t } = useI18n();

  return (
    <div className="flex items-center gap-2 shrink-0">
      <LanguageSwitcher />
      <ThemeToggle />

      {/* Call icon (phones only — md+ shows the number in the utility strip) */}
      <a
        href={SITE_CONFIG.phone.href}
        aria-label={`${t.common.callUs} ${SITE_CONFIG.phone.display}`}
        className="md:hidden w-9 h-9 rounded-full bg-fg/[0.06] border border-fg/10 text-lime flex items-center justify-center shrink-0 hover:bg-fg/10 transition-colors"
      >
        <Phone className="w-4 h-4" />
      </a>

      {/* Single primary CTA */}
      <button
        type="button"
        onClick={onBookNow}
        className="group hidden sm:inline-flex items-center gap-1.5 ps-4 pe-3 py-2 rounded-full bg-[#f27438] hover:bg-[#d9f941] text-[#121118] font-display font-extrabold text-[13px] shadow-[0_6px_20px_-6px_rgba(242,116,56,0.7)] hover:shadow-[0_6px_20px_-6px_rgba(217,249,65,0.7)] transition-all duration-300 cursor-pointer whitespace-nowrap"
      >
        <span>{t.common.bookIn60Short}</span>
        <span className="w-5 h-5 rounded-full bg-black/10 flex items-center justify-center transition-transform duration-300 group-hover:-rotate-45 rtl:group-hover:rotate-45">
          <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
        </span>
      </button>

      {/* Drawer toggle (< lg) */}
      <button
        type="button"
        onClick={onToggleMobileMenu}
        aria-label={t.nav.toggleMobileMenu}
        aria-expanded={mobileMenuOpen}
        className={`lg:hidden w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
          mobileMenuOpen
            ? 'bg-[#d9f941] text-[#121118] border-[#d9f941]'
            : 'bg-fg/[0.06] text-fg border-fg/10 hover:bg-fg/10'
        }`}
      >
        {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
      </button>
    </div>
  );
}
