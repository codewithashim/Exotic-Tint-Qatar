'use client';

import React, { useState } from 'react';
import { CheckCircle2, Phone } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import {
  BookingAreaOptions,
  DEFAULT_BOOKING_AREA,
  createTicketNumber,
  useContactValidation,
} from '@/features/booking';
import { useI18n } from '@/i18n/I18nProvider';
import { type EstimatorOption, type SimulatorOption } from '@/features/services/data/services-data';
import type { ServiceDetail } from '@/features/services/data/services-data';

/** Values are stable keys (sent with the request); labels come from the dictionary. */
type InstallMode = 'Mobile Home / On-Site' | 'Doha Studio';

interface BookingSuccess {
  ticketNo: string;
  name: string;
  phone: string;
  scopeLabel: string;
  shadeLabel: string;
  area: string;
  mode: string;
}

interface ServiceBookingTicketProps {
  service: ServiceDetail;
  activeSim: SimulatorOption;
  activeEst: EstimatorOption;
}

/** Perforated cream booking ticket for this service (anchor: #service-booking-ticket). */
export default function ServiceBookingTicket({
  service,
  activeSim,
  activeEst,
}: ServiceBookingTicketProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedArea, setSelectedArea] = useState(DEFAULT_BOOKING_AREA);
  const [installMode, setInstallMode] = useState<InstallMode>('Mobile Home / On-Site');
  const [formError, setFormError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState<BookingSuccess | null>(null);
  const { t, fmt, area } = useI18n();
  const d = t.services.detail;
  const validateContactDetails = useContactValidation();
  const modeLabel = (mode: string) => (mode === 'Doha Studio' ? d.modeStudio : d.modeMobile);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateContactDetails(fullName, phone);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setFormError('');
    setBookingSuccess({
      ticketNo: createTicketNumber(`ETQ-${service.num}`, result.digits),
      name: result.name,
      phone: result.phone,
      scopeLabel: activeEst.label,
      shadeLabel: activeSim.label,
      area: selectedArea,
      mode: installMode,
    });
  };

  return (
    <section id="service-booking-ticket" className="max-w-6xl mx-auto px-4 sm:px-6">
      <div
        data-reveal="scale"
        className="rounded-3xl bg-[#f7efe1] text-[#121118] border-2 border-black shadow-[8px_8px_0px_#000] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Side: Pre-Filled Service Booking Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-5">
          <div>
            <span className="inline-block px-3 py-0.5 rounded bg-[#f27438] text-black font-mono font-extrabold text-xs border border-black mb-2">
              {fmt(d.ticketBadge, { service: service.title.toUpperCase() })}
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl leading-tight">
              {fmt(d.ticketTitle, { service: service.title })}
            </h2>
            <p className="text-xs font-semibold text-black/75 mt-1">
              {d.selectedSpec} <strong>{activeSim.label}</strong> · {d.scope}{' '}
              <strong>{activeEst.label}</strong>
            </p>
          </div>

          {bookingSuccess ? (
            <div className="p-5 rounded-2xl bg-[#d9f941] border-2 border-black shadow-[4px_4px_0px_#000] space-y-2">
              <div className="flex items-center gap-2 font-mono font-extrabold text-xs uppercase">
                <CheckCircle2 className="w-4 h-4" />
                <span>{fmt(d.estimateConfirmed, { ticket: bookingSuccess.ticketNo })}</span>
              </div>
              <p className="font-display font-extrabold text-xl">
                {fmt(t.booking.thankYou, { name: bookingSuccess.name })}
              </p>
              <p className="text-xs font-semibold text-black/85">
                {d.successService} <strong>{service.title}</strong> ({bookingSuccess.shadeLabel}) · {d.scope}{' '}
                <strong>{bookingSuccess.scopeLabel}</strong> · {d.successArea}{' '}
                <strong>{area(bookingSuccess.area)}</strong> ({modeLabel(bookingSuccess.mode)})
              </p>
              <p className="text-xs font-mono font-bold text-black">
                {fmt(d.advisorCall, { phone: bookingSuccess.phone })}
              </p>
              <button
                type="button"
                onClick={() => setBookingSuccess(null)}
                className="mt-2 px-4 py-1.5 rounded-full bg-black text-fg text-xs font-bold cursor-pointer"
              >
                {d.modify}
              </button>
            </div>
          ) : (
            <form
              id="serviceDetailBookingForm"
              onSubmit={handleBookingSubmit}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="sdName"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/70 mb-1"
                  >
                    {t.booking.fullName}
                  </label>
                  <input
                    id="sdName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={d.namePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-semibold text-[#121118]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sdPhone"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/70 mb-1"
                  >
                    {t.booking.phone}
                  </label>
                  <input
                    id="sdPhone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+974 31608423"
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-mono font-bold text-[#121118]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="sdArea"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/70 mb-1"
                  >
                    {d.areaInQatar}
                  </label>
                  <select
                    id="sdArea"
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-bold text-[#121118]"
                  >
                    <BookingAreaOptions />
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sdMode"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/70 mb-1"
                  >
                    {d.installLocation}
                  </label>
                  <select
                    id="sdMode"
                    value={installMode}
                    onChange={(e) =>
                      setInstallMode(
                        e.target.value as 'Mobile Home / On-Site' | 'Doha Studio'
                      )
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-bold text-[#121118]"
                  >
                    <option value="Mobile Home / On-Site">{d.modeMobile}</option>
                    <option value="Doha Studio">{d.modeStudio}</option>
                  </select>
                </div>
              </div>

              {formError && <p className="text-xs font-extrabold text-red-600">{formError}</p>}
            </form>
          )}
        </div>

        {/* Right Stub */}
        <div className="lg:col-span-5 p-6 sm:p-10 border-t-2 lg:border-t-0 lg:border-s-2 border-dashed border-black/30 flex flex-col justify-between bg-[#f2e8d5]/60">
          <div className="space-y-3">
            <p className="font-mono text-xs font-bold uppercase text-black/70">
              {fmt(d.priority, { num: service.num })}
            </p>
            <p className="text-xs font-semibold text-black/85 leading-relaxed">
              {d.stubLead}{' '}
              <strong className="font-mono" dir="ltr">
                {SITE_CONFIG.phone.display}
              </strong>{' '}
              {d.stubExpert} <strong>{service.title}</strong> {d.stubAreas}{' '}
              <strong>{t.home.booking.contactEnd}</strong>
            </p>
          </div>

          <div className="space-y-3 mt-6">
            <button
              type="submit"
              form="serviceDetailBookingForm"
              className="w-full py-3.5 px-6 rounded-full bg-[#f27438] hover:bg-[#ff854d] text-[#121118] font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000] cursor-pointer"
            >
              {t.booking.sendRequest}
            </button>
            <a
              href={SITE_CONFIG.phone.href}
              className="block text-center py-3.5 px-6 rounded-full bg-page text-fg font-extrabold text-sm border-2 border-black"
            >
              {t.common.callUs} <bdi dir="ltr">{SITE_CONFIG.phone.display}</bdi>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
