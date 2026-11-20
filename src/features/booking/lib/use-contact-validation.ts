'use client';

import { useCallback } from 'react';
import { useI18n } from '@/i18n/I18nProvider';
import { validateContactDetails, type ContactValidationResult } from './validation';

/** `validateContactDetails` with the error message in the active language. */
export function useContactValidation() {
  const { t } = useI18n();
  return useCallback(
    (fullName: string, phone: string): ContactValidationResult => {
      const result = validateContactDetails(fullName, phone);
      if (result.ok) return result;
      return { ...result, error: result.code === 'name' ? t.booking.errorName : t.booking.errorPhone };
    },
    [t]
  );
}
