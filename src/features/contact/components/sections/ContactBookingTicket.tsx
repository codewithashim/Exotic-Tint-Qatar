'use client';

import React, { useState } from 'react';
import { CheckCircle2, Phone } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { BookingAreaOptions, createTicketNumber, useContactValidation } from '@/features/booking';
import {
  NO_COMBO_SERVICE,
  REQUEST_MODE_IDS,
  TIME_SLOT_IDS,
} from '@/features/contact/data/contact-data';
import { useServiceTitle, useServices } from '@/features/services';
import { useI18n } from '@/i18n/I18nProvider';

interface SubmittedTicket {
  ticketNo: string;
  mode: string;
  name: string;
  phone: string;
  primaryService: string;
  comboService: string;
  area: string;
  timeSlot: string;
}

interface ContactBookingTicketProps {
  primaryService: string;
  setPrimaryService: (service: string) => void;
  selectedArea: string;
  setSelectedArea: (area: string) => void;
}

/** The main booking & dispatch form (anchor: #contact-ticket-module). */
export default function ContactBookingTicket({
  primaryService,
  setPrimaryService,
  selectedArea,
  setSelectedArea,
}: ContactBookingTicketProps) {
  const [requestMode, setRequestMode] = useState<string>('Fast 60-Second Quote');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [comboService, setComboService] = useState<string>(NO_COMBO_SERVICE);
  const [preferredTime, setPreferredTime] = useState<string>(TIME_SLOT_IDS[0]);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<SubmittedTicket | null>(null);
  const { t, fmt, area } = useI18n();
  const c = t.contact;
  const h = t.services.hub;
  const ALL_SERVICES = useServices();
  const serviceTitle = useServiceTitle();
  const validateContactDetails = useContactValidation();

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateContactDetails(fullName, phone);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setFormError('');
    setSubmittedTicket({
      ticketNo: createTicketNumber('ETQ-CNT', result.digits),
      mode: requestMode,
      name: result.name,
      phone: result.phone,
      primaryService,
      comboService,
      area: selectedArea,
      timeSlot: preferredTime,
    });
  };

  return (
    <section id="contact-ticket-module" className="max-w-6xl mx-auto px-4 sm:px-6">
      <div
        data-reveal="scale"
        className="rounded-3xl bg-[#f7efe1] text-[#121118] border-2 border-black shadow-[8px_8px_0px_#000] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left 7 Cols: Interactive Multi-Mode Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-page text-lime font-mono text-xs font-bold">
                {c.ticketBadge}
              </span>
              <span className="text-xs font-mono font-extrabold text-black/70">
                {c.noFees}
              </span>
            </div>

            <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight leading-[1.05]">
              {c.ticketTitle}
            </h2>

            {/* Request Mode Selector Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
              {REQUEST_MODE_IDS.map((id) => {
                const isActive = requestMode === id;
                const m = c.modes[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRequestMode(id)}
                    aria-pressed={isActive}
                    className={`p-3 rounded-2xl border-2 border-black text-start transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#d9f941] text-[#121118] shadow-[3px_3px_0px_#000]'
                        : 'bg-white text-black/80 hover:bg-white/90'
                    }`}
                  >
                    <p className="font-display font-extrabold text-xs leading-snug">{m.label}</p>
                    <p className="text-[10px] font-medium text-black/70 mt-0.5 line-clamp-2">
                      {m.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {submittedTicket ? (
            <div className="p-6 rounded-2xl bg-[#6ee7b7] border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded bg-black text-fg font-mono text-xs font-bold">
                  {fmt(c.dispatchTicket, { ticket: submittedTicket.ticketNo })}
                </span>
                <span className="font-extrabold text-xs uppercase">{c.priorityLogged}</span>
              </div>
              <h3 className="font-display font-extrabold text-2xl">
                {fmt(t.booking.thankYou, { name: submittedTicket.name })}
              </h3>
              <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                {c.registeredLead} <strong>{c.modes[submittedTicket.mode]?.label ?? submittedTicket.mode}</strong>{' '}
                {c.registeredFor} <strong>{serviceTitle(submittedTicket.primaryService)}</strong>
                {submittedTicket.comboService !== NO_COMBO_SERVICE
                  ? ` + ${serviceTitle(submittedTicket.comboService)}`
                  : ''}{' '}
                {c.registeredIn} <strong>{area(submittedTicket.area)}</strong> (
                {c.times[submittedTicket.timeSlot] ?? submittedTicket.timeSlot})
                {c.registeredCall}{' '}
                <strong className="font-mono" dir="ltr">
                  {submittedTicket.phone}
                </strong>{' '}
                {c.registeredEnd}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setSubmittedTicket(null)}
                  className="px-4 py-2 rounded-full bg-page text-fg text-xs font-bold cursor-pointer"
                >
                  {c.submitAnother}
                </button>
                <a
                  href={SITE_CONFIG.phone.href}
                  className="px-4 py-2 rounded-full bg-white text-[#121118] border border-black text-xs font-extrabold font-mono"
                >
                  {fmt(c.callNow, { phone: '' })}
                  <bdi dir="ltr">{SITE_CONFIG.phone.display}</bdi>
                </a>
              </div>
            </div>
          ) : (
            <form
              id="contactPageForm"
              onSubmit={handleContactSubmit}
              className="space-y-4"
              noValidate
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="cpName"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/80 mb-1"
                  >
                    {h.yourName}
                  </label>
                  <input
                    id="cpName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={c.namePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-semibold text-[#121118]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cpPhone"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/80 mb-1"
                  >
                    {c.phoneLabel}
                  </label>
                  <input
                    id="cpPhone"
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
                    htmlFor="cpPrimaryService"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/80 mb-1"
                  >
                    {c.primaryService}
                  </label>
                  <select
                    id="cpPrimaryService"
                    value={primaryService}
                    onChange={(e) => setPrimaryService(e.target.value)}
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
                    htmlFor="cpComboService"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/80 mb-1"
                  >
                    {c.secondService}
                  </label>
                  <select
                    id="cpComboService"
                    value={comboService}
                    onChange={(e) => setComboService(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-bold text-[#121118]"
                  >
                    <option value={NO_COMBO_SERVICE}>{c.noneSingle}</option>
                    {ALL_SERVICES.map((s) => (
                      <option key={s.slug} value={s.id}>
                        + {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="cpArea"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/80 mb-1"
                  >
                    {h.location}
                  </label>
                  <select
                    id="cpArea"
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-bold text-[#121118]"
                  >
                    <BookingAreaOptions />
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="cpTime"
                    className="block text-[11px] font-extrabold uppercase tracking-wider text-black/80 mb-1"
                  >
                    {c.timeLabel}
                  </label>
                  <select
                    id="cpTime"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-bold text-[#121118]"
                  >
                    {TIME_SLOT_IDS.map((slot) => (
                      <option key={slot} value={slot}>
                        {c.times[slot]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="cpNotes"
                  className="block text-[11px] font-extrabold uppercase tracking-wider text-black/80 mb-1"
                >
                  {c.notesLabel}
                </label>
                <input
                  id="cpNotes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={c.notesPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-black text-sm font-semibold text-[#121118]"
                />
              </div>

              {formError && <p className="text-xs font-extrabold text-red-600">{formError}</p>}
            </form>
          )}
        </div>

        {/* Right 5 Cols: Perforated Ticket Stub */}
        <div className="lg:col-span-5 p-6 sm:p-10 border-t-2 lg:border-t-0 lg:border-s-2 border-dashed border-black/30 flex flex-col justify-between bg-[#f2e8d5]/60">
          <div className="space-y-4">
            <p className="font-mono text-xs font-bold tracking-widest uppercase text-black/70">
              {c.stubLabel} <bdi dir="ltr">{SITE_CONFIG.phone.display}</bdi>
            </p>

            <div className="p-4 rounded-2xl bg-white border-2 border-black shadow-[3px_3px_0px_#000] space-y-2">
              <p className="font-mono font-extrabold text-[11px] uppercase text-black/60">
                {c.config}
              </p>
              <p className="font-display font-extrabold text-base text-[#121118]">
                {serviceTitle(primaryService)}
              </p>
              {comboService !== NO_COMBO_SERVICE && (
                <p className="text-xs font-extrabold text-tangerine">+ {serviceTitle(comboService)}</p>
              )}
              <div className="flex items-center justify-between text-xs font-mono font-bold text-black/75 pt-2 border-t border-black/10">
                <span>{fmt(c.areaLabel, { area: area(selectedArea) })}</span>
                <span>{fmt(c.modeLabel, { mode: c.modes[requestMode]?.short ?? '' })}</span>
              </div>
            </div>

            <ul className="space-y-2 text-xs font-bold text-black/85">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{c.perk1}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{c.perk2}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{c.perk3}</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3 mt-6">
            <button
              type="submit"
              form="contactPageForm"
              className="w-full py-3.5 px-6 rounded-full bg-[#f27438] hover:bg-[#ff854d] text-[#121118] font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000] transition-transform active:translate-y-0.5 cursor-pointer"
            >
              {c.sendNow}
            </button>

            <a
              href={SITE_CONFIG.phone.href}
              className="block w-full py-3.5 px-6 rounded-full bg-page hover:bg-black/85 text-fg font-extrabold text-sm text-center border-2 border-black font-mono"
            >
              {t.common.callUs} <bdi dir="ltr">{SITE_CONFIG.phone.display}</bdi>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
