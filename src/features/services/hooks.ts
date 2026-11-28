'use client';

import { useI18n } from '@/i18n/I18nProvider';
import {
  getDefaultSpecLabels,
  getServiceBySlug,
  getServiceCategoryLabels,
  getServices,
} from './data/services-data';
import { getServiceAreas } from './data/service-areas';

/** The service catalogue in the active language. */
export function useServices() {
  return getServices(useI18n().locale);
}

export function useService(slug: string) {
  return getServiceBySlug(slug, useI18n().locale);
}

export function useServiceCategoryLabels() {
  return getServiceCategoryLabels(useI18n().locale);
}

export function useServiceAreas() {
  return getServiceAreas(useI18n().locale);
}

/** Localised display title for a service id (booking values stay English ids). */
export function useServiceTitle() {
  const services = useServices();
  return (id: string) => services.find((s) => s.id === id)?.title ?? id;
}

export function useDefaultSpecLabels() {
  return getDefaultSpecLabels(useI18n().locale);
}
