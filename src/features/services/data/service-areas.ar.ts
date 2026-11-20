import type { Overlay } from '@/i18n/localize';
import type { ServiceArea } from './service-areas';

/** Arabic display text for SERVICE_AREAS_DATA, in the same order. */
export const SERVICE_AREAS_AR: Overlay<Pick<ServiceArea, 'title' | 'sub'>>[] = [
  { title: 'لوسيل', sub: 'تظليل النوافذ وحماية الرخام في لوسيل' },
  { title: 'الخيسة', sub: 'أفلام نوافذ الفلل وتظليل الخصوصية' },
  { title: 'الغرافة', sub: 'تظليل نوافذ المنازل وطلاء النانو للكنب' },
  { title: 'اللؤلؤة قطر', sub: 'تظليل زجاج الفلل الفاخرة وأفلام حماية الحجر' },
  { title: 'الدوحة', sub: 'تظليل النوافذ التجارية في الدوحة والأفلام المصنفرة' },
  { title: 'الريان', sub: 'أفلام صد الحرارة والحماية من الأشعة فوق البنفسجية' },
  { title: 'الوكرة', sub: 'أفلام نوافذ المنازل وأفلام أمان الزجاج' },
  { title: 'المناطق المجاورة', sub: 'خدمة متنقلة وفي الموقع في جميع أنحاء قطر' },
];
