'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES } from '@/config/routes';
import { BOOKING_AREAS } from '@/config/site';
import {
  useServiceCategoryLabels,
  useServices,
  type ServiceDetail,
} from '@/features/services';
import { useI18n } from '@/i18n/I18nProvider';

interface ServicesMegaMenuProps {
  /** Called when a page link in the menu is followed (closes the menu). */
  onNavigate: () => void;
  onQuickBook: (serviceId: string) => void;
  onPickArea: (area: string) => void;
}

function MegaMenuServiceItem({
  item,
  isHovered,
  onHover,
  onClick,
}: {
  item: ServiceDetail;
  isHovered: boolean;
  onHover: () => void;
  onClick: () => void;
}) {
  const { t, fmt } = useI18n();
  return (
    <SiteLink
      href={ROUTES.service(item.slug)}
      onMouseEnter={onHover}
      onNavigate={onClick}
      className={`w-full p-2.5 xl:p-3 rounded-2xl border-2 text-start transition-all flex items-start justify-between gap-3 cursor-pointer ${
        isHovered
          ? `${item.bgClass} text-[#121118] border-black shadow-[3px_3px_0px_#000]`
          : 'bg-page text-fg border-black/60 hover:border-fg/30'
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`font-mono font-extrabold text-[10px] px-1.5 py-0.5 rounded border border-black ${
              isHovered ? 'bg-white text-black' : `${item.bgClass} text-black`
            }`}
          >
            {item.num}
          </span>
          <p className="font-display font-extrabold text-sm truncate">{item.title}</p>
        </div>
        <p
          className={`text-[11px] mt-1 line-clamp-1 ${
            isHovered ? 'text-black/80 font-semibold' : 'text-fg-muted'
          }`}
        >
          {fmt(t.header.megaItemHint, { badge: item.badge })}
        </p>
      </div>
      <ArrowRight className="w-4 h-4 shrink-0 mt-1 rtl:-scale-x-100" />
    </SiteLink>
  );
}

function ServiceColumn({
  heading,
  headingClass,
  meta,
  services,
  hovered,
  onHover,
  onNavigate,
}: {
  heading: string;
  headingClass: string;
  meta: string;
  services: ServiceDetail[];
  hovered: ServiceDetail;
  onHover: (s: ServiceDetail) => void;
  onNavigate: () => void;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between border-b border-fg/10 pb-2">
        <span className={`font-mono font-extrabold text-[11px] uppercase ${headingClass}`}>
          {heading}
        </span>
        <span className="text-[10px] font-mono text-fg-muted">{meta}</span>
      </div>
      <div className="space-y-2">
        {services.map((item) => (
          <MegaMenuServiceItem
            key={item.slug}
            item={item}
            isHovered={hovered.slug === item.slug}
            onHover={() => onHover(item)}
            onClick={onNavigate}
          />
        ))}
      </div>
    </div>
  );
}

/** 3-column desktop services mega menu with a live "spotlight" card (lg+). */
export default function ServicesMegaMenu({
  onNavigate,
  onQuickBook,
  onPickArea,
}: ServicesMegaMenuProps) {
  const { t, fmt, area } = useI18n();
  const services = useServices();
  const categoryLabels = useServiceCategoryLabels();
  const glassFilmServices = services.filter((s) => s.category === 'glass-film');
  const surfaceInteriorServices = services.filter((s) => s.category === 'surface-interior');
  const [hoveredSlug, setHoveredSlug] = useState(services[0].slug);
  const hovered = services.find((s) => s.slug === hoveredSlug) ?? services[0];
  const setHovered = (s: ServiceDetail) => setHoveredSlug(s.slug);

  return (
    <div className="mega-menu hidden lg:block border-t-2 border-black bg-page/98 backdrop-blur-2xl py-5 px-6 shadow-2xl max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain">
      <div className="max-w-6xl mx-auto rounded-3xl bg-surface border-2 border-black shadow-[8px_8px_0px_#000] p-5 xl:p-6 grid grid-cols-12 gap-5 xl:gap-6">
        {/* Column 1: glass & window films */}
        <div className="col-span-4">
          <ServiceColumn
            heading={categoryLabels['glass-film']}
            headingClass="text-tangerine"
            meta={t.header.megaGlassMeta}
            services={glassFilmServices}
            hovered={hovered}
            onHover={setHovered}
            onNavigate={onNavigate}
          />
        </div>

        {/* Column 2: surface & interior finishes + dispatch zones */}
        <div className="col-span-4 flex flex-col justify-between space-y-3">
          <ServiceColumn
            heading={categoryLabels['surface-interior']}
            headingClass="text-lime"
            meta={t.header.megaSurfaceMeta}
            services={surfaceInteriorServices}
            hovered={hovered}
            onHover={setHovered}
            onNavigate={onNavigate}
          />

          <div className="p-3.5 rounded-2xl bg-page border-2 border-black space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono font-extrabold text-[10px] uppercase text-mint">
                {t.header.dispatchZones}
              </p>
              <SiteLink
                href={ROUTES.services}
                onNavigate={onNavigate}
                className="text-[10px] font-mono font-extrabold text-lime underline cursor-pointer"
              >
                {fmt(t.header.viewAllServices, { count: services.length })}{' '}
                <span className="inline-block rtl:-scale-x-100">→</span>
              </SiteLink>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BOOKING_AREAS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => onPickArea(a)}
                  className="px-2 py-1 rounded-md bg-surface hover:bg-[#f27438] hover:text-black text-[10px] font-mono font-bold text-fg-soft border border-fg/15 transition-colors cursor-pointer"
                >
                  📍 {area(a)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Column 3: Spotlight card for the hovered service */}
        <div className="col-span-4">
          <div
            className={`${hovered.bgClass} text-[#121118] h-full rounded-2xl border-2 border-black shadow-[4px_4px_0px_#000] p-4 xl:p-5 flex flex-col justify-between`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="px-2.5 py-0.5 rounded bg-white border-2 border-black font-mono font-extrabold text-[10px] uppercase">
                  {fmt(t.header.spotlight, { num: hovered.num })}
                </span>
                <span className="font-mono font-extrabold text-[10px] uppercase">
                  {hovered.badge}
                </span>
              </div>

              <div className="aspect-[16/9] rounded-xl overflow-hidden border-2 border-black bg-[#0d1117] mb-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={hovered.image}
                  alt={hovered.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <h3 className="font-display font-extrabold text-lg xl:text-xl leading-tight">
                {hovered.title}
              </h3>
              <p className="text-xs font-medium text-black/85 mt-1 line-clamp-2 leading-relaxed">
                {hovered.desc}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 mt-3 border-t border-black/20">
              <SiteLink
                href={ROUTES.service(hovered.slug)}
                onNavigate={onNavigate}
                className="py-2 px-3 rounded-xl bg-white hover:bg-[#d9f941] text-[#121118] font-display font-extrabold text-xs border-2 border-black shadow-[2px_2px_0px_#000] transition-colors cursor-pointer text-center"
              >
                {t.header.servicePage} <span className="inline-block rtl:-scale-x-100">→</span>
              </SiteLink>
              <button
                type="button"
                onClick={() => onQuickBook(hovered.id)}
                className="py-2 px-3 rounded-xl bg-page hover:bg-black/85 text-fg font-display font-extrabold text-xs border-2 border-black transition-colors cursor-pointer text-center"
              >
                {t.common.bookIn60Short} 🔥
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
