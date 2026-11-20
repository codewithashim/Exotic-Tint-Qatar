'use client';

import { ShieldCheck, Sun, ThermometerSnowflake, Zap } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';

/** "Why customers trust us" — four key benefit cards. */
export default function TrustBenefitsSection() {
  const { t } = useI18n();
  const c = t.home.trust;
  const cards = [
    { Icon: ThermometerSnowflake, bg: 'bg-[#f27438]', title: c.heatTitle, body: c.heatBody },
    { Icon: Sun, bg: 'bg-[#d9f941]', title: c.uvTitle, body: c.uvBody },
    { Icon: ShieldCheck, bg: 'bg-[#6ee7b7]', title: c.privacyTitle, body: c.privacyBody },
    { Icon: Zap, bg: 'bg-[#f45b9a]', title: c.energyTitle, body: c.energyBody },
  ];

  return (
    <section id="about" className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-14">
      <div className="mb-6" data-reveal>
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-fg">{c.title}</h2>
        <p className="text-xs sm:text-sm text-fg-dim mt-1">{c.intro}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-reveal data-reveal-stagger>
        {cards.map(({ Icon, bg, title, body }) => (
          <div
            key={title}
            data-tilt
            className="group p-5 rounded-2xl bg-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2 transition-[border-color,box-shadow] duration-300 hover:border-fg/20 hover:shadow-[6px_6px_0px_#000]"
          >
            <span
              className={`w-10 h-10 rounded-xl ${bg} border-2 border-black flex items-center justify-center text-black transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110`}
            >
              <Icon className="w-5 h-5" />
            </span>
            <h3 className="font-display font-extrabold text-lg text-fg">{title}</h3>
            <p className="text-xs text-fg-dim leading-relaxed">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
