"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Power } from "lucide-react";
import SiteLink from "@/components/ui/SiteLink";
import { ROUTES } from "@/config/routes";
import { useI18n } from "@/i18n/I18nProvider";
import { MOTION_QUERIES } from "@/lib/gsap";

const PANES = 4;
const AUTO_DEMO_MS = 3400;
/** Delay between neighbouring panes when the whole wall switches (ms) — the "wave". */
const WAVE_STEP = 110;

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });
const pad = (n: number) => String(n).padStart(2, "0");
interface GlassState {
  /** Per pane: true = powered = clear. */
  panes: boolean[];
  /** Per pane switch counter — re-keys the shimmer so it replays on every change. */
  flips: number[];
}

/** Switch every pane to `clear`, bumping the counter only on panes that actually change. */
const switchAll = (g: GlassState, clear: boolean): GlassState => ({
  panes: g.panes.map(() => clear),
  flips: g.flips.map((n, i) => (g.panes[i] !== clear ? n + 1 : n)),
});

/* ------------------------------------------------------------------------------------------------
 * The room behind the glass — pure CSS/SVG, gently animated so the blur has something live to hide.
 * ---------------------------------------------------------------------------------------------- */
function OfficeScene() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden bg-[linear-gradient(180deg,#2a2737_0%,#1f1d2a_62%,#15141c_100%)]"
    >
      {/* Window with dusk skyline */}
      <div className="absolute left-[6%] top-[9%] w-[50%] h-[46%] rounded-md overflow-hidden border-4 border-[#14131a] bg-[linear-gradient(180deg,#3b2a6b_0%,#9d4f8c_45%,#f59e62_80%,#ffd08a_100%)]">
        <div className="absolute right-[18%] bottom-[22%] w-[16%] aspect-square rounded-full bg-[#ffe3a3] shadow-[0_0_40px_14px_rgb(255_200_120/0.55)]" />
        <svg
          viewBox="0 0 200 80"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 w-full h-[70%]"
        >
          <path
            d="M0 80 V52 H10 V40 H18 V52 H26 V30 H32 V22 H36 V30 H42 V56 H52 V44 H62 V60 H70 V26 L76 12 L82 26 V60 H92 V48 H104 V36 H112 V48 H120 V58 H130 V18 H134 V8 H136 V18 H140 V58 H150 V42 H162 V54 H172 V34 H182 V54 H192 V46 H200 V80 Z"
            fill="#1a1626"
          />
        </svg>
        {[
          [14, 70],
          [34, 58],
          [37, 64],
          [74, 48],
          [78, 60],
          [66, 74],
          [88, 72],
          [92, 66],
          [33, 76],
          [16, 82],
        ].map(([x, y], i) => (
          <span
            key={i}
            className="sg-twinkle absolute w-[1.4%] aspect-[1/1.4] bg-[#ffd98a]"
            style={{ left: `${x}%`, top: `${y}%`, ...delay(i * 0.37) }}
          />
        ))}
        <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-[#14131a]" />
      </div>

      {/* Wall screen with live chart */}
      <div className="absolute right-[7%] top-[13%] w-[28%] h-[32%] rounded-md bg-[#0d0c12] border-4 border-[#0a0a0e] p-[3%] flex flex-col">
        <div className="flex gap-1.5">
          <span className="h-1.5 w-1/3 rounded-full bg-white/50" />
          <span className="h-1.5 w-1/6 rounded-full bg-white/20" />
        </div>
        <div className="mt-auto flex items-end gap-[6%] h-[70%]">
          {[
            "#d9f941",
            "#6ee7b7",
            "#d9f941",
            "#f27438",
            "#6ee7b7",
            "#d9f941",
          ].map((c, i) => (
            <span
              key={i}
              className="sg-bar flex-1 h-full rounded-t-sm origin-bottom"
              style={{ backgroundColor: c, ...delay(i * 0.25) }}
            />
          ))}
        </div>
      </div>

      {/* Pendant lamps */}
      {[30, 64].map((x) => (
        <div
          key={x}
          className="absolute top-0 -translate-x-1/2"
          style={{ left: `${x}%` }}
        >
          <div className="mx-auto w-px h-[7vh] max-h-14 bg-white/30" />
          <div className="w-12 h-5 rounded-t-full bg-[#111016] border-b-2 border-[#ffd98a]" />
          <div className="absolute left-1/2 top-full -translate-x-1/2 w-40 h-40 rounded-full bg-[radial-gradient(circle,rgb(255_217_138/0.35),transparent_65%)]" />
        </div>
      ))}

      {/* People */}
      {[
        { x: 26, c: "#6ee7b7", h: 1 },
        { x: 44, c: "#f45b9a", h: 0.94 },
        { x: 62, c: "#a78bfa", h: 1.04 },
        { x: 78, c: "#f27438", h: 0.96 },
      ].map((p, i) => (
        <div
          key={p.x}
          className="sg-talk absolute bottom-[30%] -translate-x-1/2 flex flex-col items-center origin-bottom"
          style={{ left: `${p.x}%`, width: `${9 * p.h}%`, ...delay(i * 0.6) }}
        >
          <span className="w-[46%] aspect-square rounded-full bg-[#e8c3a0]" />
          <span
            className="mt-[6%] w-full aspect-[1.4] rounded-t-[45%]"
            style={{ backgroundColor: p.c }}
          />
        </div>
      ))}

      {/* Table with laptops */}
      <div className="absolute left-[12%] right-[8%] bottom-[16%] h-[16%] bg-[linear-gradient(180deg,#a0703f,#7a4f28)] [clip-path:polygon(6%_0,94%_0,100%_100%,0_100%)]" />
      <div className="absolute left-[12%] right-[8%] bottom-[13%] h-[3%] bg-[#4a2f17]" />
      {[32, 52, 70].map((x) => (
        <span
          key={x}
          className="absolute bottom-[27%] w-[9%] h-[6%] -translate-x-1/2 rounded-t-sm bg-[#cfd3da] border-b-2 border-[#8b9099]"
          style={{ left: `${x}%` }}
        >
          <span className="absolute inset-[18%] rounded-[1px] bg-[#6ee7b7]/50" />
        </span>
      ))}

      {/* Plant */}
      <div className="absolute left-[2%] bottom-[8%] w-[9%] flex flex-col items-center">
        <div className="relative w-full aspect-square">
          {[-30, -10, 12, 32, 0].map((r, i) => (
            <span
              key={i}
              className="absolute left-1/2 bottom-0 w-[34%] h-[90%] -translate-x-1/2 origin-bottom rounded-[50%] bg-[#2f7d4f]"
              style={{
                transform: `translateX(-50%) rotate(${r}deg)`,
                opacity: 0.8 + i * 0.04,
              }}
            />
          ))}
        </div>
        <span className="w-[70%] aspect-[1.3] rounded-b-lg bg-[#d8cfc0]" />
      </div>

      {/* Floor */}
      <div className="absolute inset-x-0 bottom-0 h-[13%] bg-[linear-gradient(180deg,#2d2a36,#1a1921)]" />
    </div>
  );
}

/**
 * Smart (switchable) glass — a live office behind a four-panel smart-film partition. Panels frost
 * with a real backdrop blur, switch together in a wave from the master switch, or one at a time.
 * Demos itself while on screen until the visitor takes control.
 */
export default function SmartGlassSection() {
  const { t, fmt } = useI18n();
  const s = t.home.smartGlass;
  const sectionRef = useRef<HTMLElement>(null);
  const [glass, setGlass] = useState<GlassState>(() => ({
    panes: Array(PANES).fill(false),
    flips: Array(PANES).fill(0),
  }));
  const { panes, flips } = glass;
  const [wave, setWave] = useState(false);
  const [userControlled, setUserControlled] = useState(false);

  const allClear = panes.every(Boolean);
  const privateCount = panes.filter((p) => !p).length;
  const privacy = Math.round((privateCount / PANES) * 100);

  const setPane = (i: number) => {
    setUserControlled(true);
    setWave(false);
    setGlass((g) => ({
      panes: g.panes.map((p, j) => (j === i ? !p : p)),
      flips: g.flips.map((n, j) => (j === i ? n + 1 : n)),
    }));
  };

  // Self-demo: the whole wall flips while on screen, until the visitor interacts.
  useEffect(() => {
    const el = sectionRef.current;
    if (
      !el ||
      userControlled ||
      window.matchMedia(MOTION_QUERIES.reduce).matches
    )
      return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (entry.isIntersecting)
          timer = setInterval(() => {
            setWave(true);
            setGlass((g) => switchAll(g, !g.panes.every(Boolean)));
          }, AUTO_DEMO_MS);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [userControlled]);

  const masterToggle = () => {
    setUserControlled(true);
    setWave(true);
    setGlass((g) => switchAll(g, !allClear));
  };

  return (
    <section
      ref={sectionRef}
      id="smart-glass"
      className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Live partition */}
        <div
          className="order-2 lg:order-none lg:col-span-7"
          data-reveal="start"
        >
          <div
            dir="ltr"
            data-theme-scope="dark"
            className="relative aspect-[4/3.2] rounded-[28px] border-2 border-black shadow-[8px_8px_0_#000] overflow-hidden bg-[#121118]"
          >
            {/* Inner clip: backdrop-filter children can escape overflow+radius clipping in Chromium */}
            <div className="absolute inset-0 overflow-hidden rounded-[26px] [clip-path:inset(0_round_26px)]">
              <OfficeScene />

              {/* Glass wall: top/bottom rails + four switchable panes */}
              <div className="absolute inset-0 flex flex-col">
                <div className="h-3 sm:h-4 bg-[#1b1a22] border-b border-white/10" />
                <div className="flex-1 grid grid-cols-4">
                  {panes.map((clear, i) => (
                    <button
                      key={i}
                      type="button"
                      role="switch"
                      aria-checked={clear}
                      aria-label={`${fmt(s.paneLabel, { n: i + 1 })}: ${clear ? s.clear : s.private}`}
                      onClick={() => setPane(i)}
                      className="group relative overflow-hidden border-x-2 border-[#1b1a22] cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#d9f941]"
                      style={{
                        backdropFilter: clear
                          ? "blur(0px)"
                          : "blur(16px) saturate(0.7) brightness(1.12)",
                        WebkitBackdropFilter: clear
                          ? "blur(0px)"
                          : "blur(16px) saturate(0.7) brightness(1.12)",
                        backgroundColor: clear
                          ? "rgb(255 255 255 / 0.03)"
                          : "rgb(232 236 242 / 0.6)",
                        transition:
                          "backdrop-filter 0.6s ease, -webkit-backdrop-filter 0.6s ease, background-color 0.6s ease",
                        transitionDelay: wave ? `${i * WAVE_STEP}ms` : "0ms",
                      }}
                    >
                      {/* Reflection streak (stronger when clear) */}
                      <span
                        className="absolute inset-0 transition-opacity duration-500 bg-[linear-gradient(115deg,rgb(255_255_255/0.16)_0%,transparent_30%,transparent_62%,rgb(255_255_255/0.1)_80%,transparent_100%)]"
                        style={{ opacity: clear ? 1 : 0.35 }}
                      />
                      {/* Frosted grain */}
                      <span
                        className="absolute inset-0 transition-opacity duration-500 [background-image:radial-gradient(rgb(255_255_255/0.5)_0.6px,transparent_0.6px)] [background-size:4px_4px]"
                        style={{
                          opacity: clear ? 0 : 0.35,
                          transitionDelay: wave ? `${i * WAVE_STEP}ms` : "0ms",
                        }}
                      />
                      {/* Liquid-crystal shimmer on every switch */}
                      {flips[i] > 0 && (
                        <span
                          key={flips[i]}
                          className="sg-shimmer absolute inset-x-0 h-1/3 bg-[linear-gradient(180deg,transparent,rgb(217_249_65/0.35),rgb(255_255_255/0.5),transparent)]"
                          style={delay(wave ? (i * WAVE_STEP) / 1000 : 0)}
                        />
                      )}
                      {/* Pane state chip */}
                      <span
                        className={`absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full font-mono font-extrabold text-[8px] sm:text-[10px] uppercase border transition-colors duration-500 ${
                          clear
                            ? "bg-black/50 text-[#d9f941] border-[#d9f941]/50"
                            : "bg-white/80 text-[#121118] border-black/20"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${clear ? "bg-[#d9f941]" : "bg-[#121118]/40"}`}
                        />
                        {clear ? s.clear : s.private}
                      </span>
                      <span className="absolute inset-0 ring-inset ring-0 group-hover:ring-2 ring-white/40 transition-[box-shadow]" />
                    </button>
                  ))}
                </div>
                <div className="h-3 sm:h-4 bg-[#1b1a22] border-t border-white/10" />
              </div>
            </div>
          </div>
          <p className="mt-3 text-center font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-fg-muted">
            {s.tapPaneHint}
          </p>
          <p className="sr-only">{s.sceneLabel}</p>
        </div>

        {/* Copy + smart switch */}
        {/* contents on mobile so the heading, partition and switch stack in reading order */}
        <div
          className="contents lg:block lg:col-span-5 lg:space-y-6"
          data-reveal="end"
        >
          <div className="order-1 lg:order-none">
            <span className="inline-block px-3 py-1 rounded-md bg-[#d9f941] text-[#121118] border-2 border-black font-mono font-extrabold text-[10px] sm:text-[11px] uppercase shadow-[2px_2px_0px_#000]">
              {s.badge}
            </span>
            <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-5xl text-fg leading-[1.02] tracking-tight">
              {s.title} <span className="text-lime">{s.titleAccent}</span>
            </h2>
            <p className="mt-3 text-sm text-fg-dim leading-relaxed">
              {s.intro}
            </p>
          </div>

          <div className="order-3 lg:order-none space-y-6">
            {/* Smart switch panel */}
            <div className="rounded-3xl border-2 border-black bg-surface shadow-[5px_5px_0_#000] p-4 sm:p-5">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  role="switch"
                  aria-checked={allClear}
                  aria-label={s.switchLabel}
                  onClick={masterToggle}
                  className={`relative w-16 h-16 shrink-0 rounded-2xl border-2 border-black flex items-center justify-center transition-[background-color,box-shadow,transform] duration-300 cursor-pointer active:translate-x-0.5 active:translate-y-0.5 ${
                    allClear
                      ? "bg-[#d9f941] text-[#121118] shadow-[0_0_0_4px_rgb(217_249_65/0.25),3px_3px_0_#000]"
                      : "bg-[#121118] text-white/70 shadow-[3px_3px_0_#000]"
                  }`}
                >
                  <Power
                    className={`w-7 h-7 transition-transform duration-300 ${allClear ? "rotate-180" : ""}`}
                    strokeWidth={2.5}
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="font-mono font-bold text-[10px] uppercase tracking-wider text-fg-muted">
                    {s.switchLabel}
                  </p>
                  <p className="font-display font-extrabold text-lg text-fg">
                    {allClear ? s.on : s.off} ·{" "}
                    {allClear
                      ? s.clear
                      : privateCount === PANES
                        ? s.private
                        : s.mixed}
                  </p>
                  {!userControlled && (
                    <p className="text-[11px] text-lime font-mono">{s.hint}</p>
                  )}
                </div>
              </div>

              {/* Per-pane toggles */}
              <div className="mt-4 grid grid-cols-4 gap-2">
                {panes.map((clear, i) => (
                  <button
                    key={i}
                    type="button"
                    role="switch"
                    aria-checked={clear}
                    aria-label={fmt(s.paneLabel, { n: i + 1 })}
                    onClick={() => setPane(i)}
                    className={`flex flex-col items-center gap-1.5 py-2 rounded-xl border-2 transition-colors cursor-pointer ${
                      clear
                        ? "border-black bg-[#d9f941]/90 text-[#121118]"
                        : "border-fg/15 bg-surface-2 text-fg hover:border-fg/40"
                    }`}
                  >
                    <span className="relative w-8 h-4 rounded-full bg-black/15">
                      <span
                        className={`absolute top-0.5 w-3 h-3 rounded-full transition-[left,background-color] duration-300 ${
                          clear
                            ? "left-[18px] bg-[#121118]"
                            : "left-0.5 bg-fg-muted"
                        }`}
                      />
                    </span>
                    <span className="font-mono font-bold text-[10px]">
                      {pad(i + 1)}
                    </span>
                  </button>
                ))}
              </div>

              {/* Privacy meter */}
              <div className="mt-4">
                <div className="flex items-center justify-between font-mono font-bold text-[10px] uppercase tracking-wider text-fg-muted">
                  <span>{s.privacyLabel}</span>
                  <span className="text-fg tabular-nums">{privacy}%</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-fg/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#6ee7b7,#d9f941)] origin-left rtl:origin-right transition-transform duration-500"
                    style={{ transform: `scaleX(${privacy / 100})` }}
                  />
                </div>
              </div>
            </div>

            <ul className="space-y-2.5">
              {s.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm text-fg-dim"
                >
                  <span className="mt-0.5 w-5 h-5 shrink-0 rounded-md bg-[#d9f941] border-2 border-black text-[#121118] flex items-center justify-center">
                    <Check className="w-3 h-3" strokeWidth={3.5} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            <SiteLink
              href={ROUTES.service("smart-film")}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#d9f941] hover:bg-white text-[#121118] font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000] hover:shadow-[2px_2px_0_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
            >
              {s.cta} <span className="inline-block rtl:-scale-x-100">→</span>
            </SiteLink>
          </div>
        </div>
      </div>
    </section>
  );
}
