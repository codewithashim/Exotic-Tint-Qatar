/**
 * Contact form option keys. These values are stable (sent with the request); their labels and the
 * contact FAQs live in the dictionary under `contact.modes`, `contact.times` and `contact.faqs`.
 */
export const REQUEST_MODE_IDS = [
  'Fast 60-Second Quote',
  'Mobile On-Site Service',
  'Free On-Site Villa/Office Audit',
] as const;

export const TIME_SLOT_IDS = [
  'Morning (8:00 AM – 12:00 PM)',
  'Afternoon (12:00 PM – 3:00 PM)',
  'Late Afternoon (3:00 PM – 6:00 PM)',
] as const;

/** Sentinel value for "no second service". */
export const NO_COMBO_SERVICE = 'None (Single Service)';
