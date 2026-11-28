import { localized, overlayList, type Overlay } from '@/i18n/localize';

export interface Testimonial {
  id: string;
  name: string;
  service: string;
  quote: string;
}

export const HAPPY_CLIENTS_DATA: Testimonial[] = [
  {
    id: '001',
    name: 'Debra Reyes',
    service: 'Nano Coating for Sofa & Marble Protection',
    quote:
      'Their nano coating for sofa and marble protection services are incredible. My furniture and surfaces look brand new, thanks to nano coating Qatar from Exotic Tint Qatar.',
  },
  {
    id: '003',
    name: 'Miranda Snyder',
    service: 'Commercial Window Tinting Doha & Frosted Film',
    quote:
      'Exotic Tint Qatar provided excellent commercial window tinting in Doha. The frosted window film designs are perfect for our office, and the heat reduction is amazing!',
  },
];

/** Arabic text by testimonial id. Client names are kept as written. */
const TESTIMONIALS_AR: Record<string, Overlay<Testimonial>> = {
  '001': {
    service: 'طلاء النانو للكنب وحماية الرخام',
    quote:
      'خدمة طلاء النانو للكنب وحماية الرخام لديهم رائعة بكل معنى الكلمة. أثاثي وأسطحي تبدو وكأنها جديدة تمامًا، بفضل طلاء النانو من Exotic Tint Qatar.',
  },
  '003': {
    service: 'تظليل النوافذ التجارية في الدوحة والأفلام المصنفرة',
    quote:
      'قدّمت Exotic Tint Qatar خدمة ممتازة في تظليل النوافذ التجارية في الدوحة. تصاميم الأفلام المصنفرة مثالية لمكتبنا، والانخفاض في الحرارة مذهل!',
  },
};

export const getTestimonials = localized<Testimonial[]>(HAPPY_CLIENTS_DATA, {
  ar: (list) => overlayList(list, TESTIMONIALS_AR, (t) => t.id),
});
