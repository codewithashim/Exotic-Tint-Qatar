'use client';

import { ArrowLeft, Share2 } from 'lucide-react';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES } from '@/config/routes';
import { useI18n } from '@/i18n/I18nProvider';
import { useSiteNavigation } from '@/hooks/use-site-navigation';

interface GallerySubHeaderProps {
  copiedShareUrl: boolean;
  handleCopyShareUrl: () => void;
}

/** Breadcrumb bar with share + quote actions. */
export default function GallerySubHeader({ copiedShareUrl, handleCopyShareUrl }: GallerySubHeaderProps) {
  const { openContact: onOpenContact } = useSiteNavigation();
  const { t } = useI18n();
  const g = t.gallery;

  return (
    <div className="bg-surface border-b-2 border-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3" data-reveal>
        <div className="flex items-center gap-2.5 text-xs font-mono">
          <SiteLink
            href={ROUTES.home}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#fbbf24] hover:bg-[#d9f941] text-[#121118] font-extrabold border-2 border-black shadow-[2px_2px_0px_#000] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:-scale-x-100" />
            <span>{t.services.backHome}</span>
          </SiteLink>
          <span className="text-fg-faint">/</span>
          <span className="text-lime font-extrabold uppercase tracking-wider">{g.crumb}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShareUrl}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-page hover:border-[#d9f941] text-fg font-mono font-bold text-xs border-2 border-black shadow-[2px_2px_0px_#000] transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-lime" />
            <span aria-live="polite">{copiedShareUrl ? g.linkCopied : g.share}</span>
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#f27438] hover:bg-[#d9f941] text-[#121118] font-display font-extrabold text-xs border-2 border-black shadow-[2px_2px_0px_#000] transition-colors cursor-pointer"
          >
            <span>{g.bookProject}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
