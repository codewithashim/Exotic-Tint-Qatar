'use client';

import { useI18n } from '@/i18n/I18nProvider';

/** Three signature promises. */
export default function AboutWhyChooseSection() {
  const { t, fmt } = useI18n();
  const a = t.about;
  const promises = [
    { num: '01', bg: 'bg-[#f27438]', title: a.promise1Title, body: a.promise1Body },
    { num: '02', bg: 'bg-[#d9f941]', title: a.promise2Title, body: a.promise2Body },
    { num: '03', bg: 'bg-[#6ee7b7]', title: a.promise3Title, body: a.promise3Body },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" data-reveal data-reveal-stagger>
        {promises.map((p) => (
          <div
            key={p.num}
            data-tilt
            className={`rounded-3xl ${p.bg} text-[#121118] border-2 border-black shadow-[6px_6px_0px_#000] p-6 space-y-3`}
          >
            <span className="inline-block px-3 py-1 rounded-lg bg-white border-2 border-black font-mono font-extrabold text-xs shadow-[2px_2px_0px_#000]">
              {fmt(a.promise, { num: p.num })}
            </span>
            <h3 className="font-display font-extrabold text-2xl leading-tight">{p.title}</h3>
            <p className="text-xs sm:text-sm font-medium text-black/85 leading-relaxed">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
