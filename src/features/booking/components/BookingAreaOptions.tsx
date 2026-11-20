'use client';

import { BOOKING_AREAS } from '@/config/site';
import { useI18n } from '@/i18n/I18nProvider';

/** `<option>` list for every "Service Area" select. Values stay English; labels are localised. */
export default function BookingAreaOptions() {
  const { area } = useI18n();
  return (
    <>
      {BOOKING_AREAS.map((value) => (
        <option key={value} value={value}>
          {area(value)}
        </option>
      ))}
    </>
  );
}
