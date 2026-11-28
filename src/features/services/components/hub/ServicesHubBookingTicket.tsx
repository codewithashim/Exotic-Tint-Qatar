'use client';

import React, { useState } from 'react';
import { Phone } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import {
  BookingAreaOptions,
  DEFAULT_BOOKING_AREA,
  createTicketNumber,
  useContactValidation,
} from '@/features/booking';
import { useServiceTitle, useServices } from '@/features/services/hooks';
import { useI18n } from '@/i18n/I18nProvider';

interface BookingResult {
  ticketNo: string;
  name: string;
  phone: string;
  service: string;
  area: string;
}

interface ServicesHubBookingTicketProps {
  selectedServiceTitle: string;
  setSelectedServiceTitle: (serviceTitle: string) => void;
}

/** Perforated cream booking ticket (anchor: #services-hub-booking). */
export default function ServicesHubBookingTicket({
  selectedServiceTitle,
  setSelectedServiceTitle,
}: ServicesHubBookingTicketProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedArea, setSelectedArea] = useState(DEFAULT_BOOKING_AREA);
  const [formError, setFormError] = useState('');
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null);
  const { t, fmt, area } = useI18n();
  const h = t.services.hub;
  const ALL_SERVICES = useServices();
  const serviceTitle = useServiceTitle();
  const validateContactDetails = useContactValidation();

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateContactDetails(fullName, phone);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setFormError('');
    setBookingResult({
      ticketNo: createTicketNumber('ETQ-SRV', result.digits),
      name: result.name,
      phone: result.phone,
      service: selectedServiceTitle,
      area: selectedArea,
    });
  };

  return (
    <section id="services-hub-booking" className="max-w-6xl mx-auto px-4 sm:px-6">
      <div
        data-reveal="scale"
        className="rounded-3xl bg-[#f7efe1] text-[#121118] border-2 border-black shadow-[8px_8px_0px_#000] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-page text-lime font-mono text-xs font-bold">
              {h.ticketBadge}
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight leading-[1.05]">
              {h.ticketTitle}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-black/75">
              {h.ticketIntro}
            </p>
          </div>

          {bookingResult ? (
            <div className="p-6 rounded-2xl bg-[#6ee7b7] border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded bg-black text-fg font-mono text-xs font-bold">
                  {fmt(h.ticketNo, { ticket: bookingResult.ticketNo })}
                </span>
                <span className="font-extrabold text-xs uppercase">{h.confirmed}</span>
              </div>
              <h3 className="font-display font-extrabold text-xl">
                {fmt(t.booking.thankYou, { name: bookingResult.name })}
              </h3>
              <p className="text-xs font-semibold">
                {h.loggedLead} <strong>{serviceTitle(bookingResult.service)}</strong> {h.loggedIn}{' '}
                <strong>{area(bookingResult.area)}</strong>
                {h.loggedCall}{' '}
                <strong className="font-mono" dir="ltr">
                  {bookingResult.phone}
                </strong>{' '}
                {h.loggedEnd}
              </p>
              <button
                type="button"
                onClick={() => setBookingResult(null)}
                className="px-4 py-2 rounded-full bg-page text-fg text-xs font-bold cursor-pointer"
              >
                {h.bookAnother}
              </button>
            </div>
          ) : (
            <form
              id="servicesHubForm"
              onSubmit={handleBookingSubmit}
              className="space-y-4"
              noValidate
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="shName"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/80 mb-1"
                  >
                    {h.yourName}
                  </label>
                  <input
                    id="shName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={h.enterName}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-semibold text-[#121118]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="shPhone"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/80 mb-1"
                  >
                    {h.phoneWhatsapp}
                  </label>
                  <input
                    id="shPhone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+974 31608423"
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-semibold text-[#121118] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="shService"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/80 mb-1"
                  >
                    {t.booking.service}
                  </label>
                  <select
                    id="shService"
                    value={selectedServiceTitle}
                    onChange={(e) => setSelectedServiceTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-bold text-[#121118]"
                  >
                    {ALL_SERVICES.map((s) => (
                      <option key={s.slug} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="shArea"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/80 mb-1"
                  >
                    {h.location}
                  </label>
                  <select
                    id="shArea"
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-bold text-[#121118]"
                  >
                    <BookingAreaOptions />
                  </select>
                </div>
              </div>

              {formError && <p className="text-xs font-extrabold text-red-600">{formError}</p>}
            </form>
          )}
        </div>

        <div className="lg:col-span-5 p-6 sm:p-10 border-t-2 lg:border-t-0 lg:border-s-2 border-dashed border-black/30 flex flex-col justify-between bg-[#f2e8d5]/60">
          <div className="space-y-3">
            <p className="font-mono text-xs font-bold uppercase text-black/70">
              {h.stubLabel} <bdi dir="ltr">{SITE_CONFIG.phone.display}</bdi>
            </p>
            <p className="text-xs font-semibold text-black/85 leading-relaxed">
              {t.home.booking.contactLead}{' '}
              <strong className="font-mono" dir="ltr">
                {SITE_CONFIG.phone.display}
              </strong>{' '}
              {h.stubBody} <strong>{t.home.booking.contactEnd}</strong>
            </p>
          </div>

          <div className="space-y-3 mt-6">
            <button
              type="submit"
              form="servicesHubForm"
              className="w-full py-3.5 px-6 rounded-full bg-[#f27438] hover:bg-[#ff854d] text-[#121118] font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000] cursor-pointer"
            >
              {t.booking.sendRequest}
            </button>
            <a
              href={SITE_CONFIG.phone.href}
              className="block text-center py-3.5 px-6 rounded-full bg-page text-fg font-extrabold text-sm border-2 border-black font-mono"
            >
              {t.common.callUs} <bdi dir="ltr">{SITE_CONFIG.phone.display}</bdi>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
