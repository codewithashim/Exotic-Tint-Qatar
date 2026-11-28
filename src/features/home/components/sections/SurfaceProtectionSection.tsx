'use client';

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { ChevronsLeftRight, Coffee, Droplets, KeyRound, Layers, ShieldCheck, ShieldOff, Sparkles } from 'lucide-react';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES } from '@/config/routes';
import { useI18n } from '@/i18n/I18nProvider';

type SurfaceFinish = 'marble' | 'steel' | 'wood';
const FINISH_ORDER: SurfaceFinish[] = ['marble', 'steel', 'wood'];
const POINT_ICONS = [Droplets, Sparkles, Layers];

/** Swatch shown in the finish picker. */
const SWATCH: Record<SurfaceFinish, string> = {
  marble: 'linear-gradient(135deg,#f4f2ee 0%,#d9d6cf 45%,#f7f6f2 55%,#c9c5bc 100%)',
  steel: 'linear-gradient(135deg,#e5e7eb 0%,#9ca3af 45%,#f3f4f6 55%,#6b7280 100%)',
  wood: 'linear-gradient(135deg,#c08552 0%,#8b5a2b 45%,#b9773f 55%,#6f4521 100%)',
};

/* ------------------------------------------------------------------------------------------------
 * Live simulation events. Every event is rendered on BOTH halves (bare + filmed); the compare
 * clip decides which outcome you see, so the same spill stains one side and beads on the other.
 * ---------------------------------------------------------------------------------------------- */
type SpillDraft = { kind: 'spill'; x: number; y: number; r: number };
type ScratchDraft = { kind: 'scratch'; x: number; y: number; x2: number; y2: number };
type SpillEvent = SpillDraft & { id: number };
type ScratchEvent = ScratchDraft & { id: number };
type SimEvent = SpillEvent | ScratchEvent;

/** How long an event stays on screen (ms) before it is cleaned up. */
const EVENT_LIFETIME = 13000;
const MAX_EVENTS = 18;
const SPILL_EVERY = 1500;
const SCRATCH_EVERY = 5200;
/** Grab distance (px) around the handle that starts a drag instead of a spill. */
const HANDLE_GRAB = 30;

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const vars = (v: Record<string, string | number>) => v as CSSProperties;

/* ------------------------------------------------------------------------------------------------
 * Procedural surface textures (SVG turbulence) — no images to download.
 * ---------------------------------------------------------------------------------------------- */
function SurfaceTexture({ finish }: { finish: SurfaceFinish }) {
  const id = useId().replace(/:/g, '');
  if (finish === 'steel') {
    return (
      <svg aria-hidden="true" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c7cbd1" />
            <stop offset="0.45" stopColor="#eef0f3" />
            <stop offset="0.55" stopColor="#d5d9de" />
            <stop offset="1" stopColor="#9aa1aa" />
          </linearGradient>
          <filter id={`${id}f`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.002 0.9" numOctaves="2" seed="4" />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.5 0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}g)`} />
        <rect width="100%" height="100%" filter={`url(#${id}f)`} opacity="0.45" />
      </svg>
    );
  }
  if (finish === 'wood') {
    return (
      <svg aria-hidden="true" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
        <defs>
          <filter id={`${id}f`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.045" numOctaves="4" seed="7" />
            <feColorMatrix
              values="0 0 0 0 0.42  0 0 0 0 0.24  0 0 0 0 0.1  0 0 0 -2.4 1.55"
            />
          </filter>
        </defs>
        <rect width="100%" height="100%" fill="#b97a44" />
        <rect width="100%" height="100%" filter={`url(#${id}f)`} />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
      <defs>
        <filter id={`${id}f`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="turbulence" baseFrequency="0.0035 0.008" numOctaves="5" seed="11" />
          <feColorMatrix values="0 0 0 0 0.52  0 0 0 0 0.47  0 0 0 0 0.4  -9 0 0 0 1.25" />
        </filter>
        <radialGradient id={`${id}g`} cx="0.3" cy="0.2" r="1">
          <stop offset="0" stopColor="#fbfaf7" />
          <stop offset="1" stopColor="#e4e0d8" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}g)`} />
      <rect width="100%" height="100%" filter={`url(#${id}f)`} opacity="0.75" />
    </svg>
  );
}

/** Drop falling onto the surface (drawn above both halves). */
function FallingDrop({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
      <span
        className="sp-fall block rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-[radial-gradient(circle_at_35%_30%,#c8915f,#5b3214_70%)] shadow-[0_8px_14px_-6px_rgb(0_0_0/0.6)]"
        style={{ width: `${Math.max(10, r * 3)}px`, height: `${Math.max(14, r * 4.2)}px` }}
      />
    </span>
  );
}

/** Bare surface: the drop splashes and soaks in as a stain. */
function BareSpill({ x, y, r }: { x: number; y: number; r: number }) {
  const size = `${r * 2.6}%`;
  return (
    <span className="sp-expire absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%`, width: size }}>
      <span className="block aspect-[1.15] relative">
        <span
          className="sp-splat absolute inset-0 rounded-[46%_54%_50%_50%]"
          style={{
            background:
              'radial-gradient(closest-side, rgb(120 72 36 / 0.34) 52%, rgb(92 52 22 / 0.7) 80%, rgb(92 52 22 / 0.18) 95%, transparent 100%)',
          }}
        />
        <span className="sp-ring absolute inset-0 rounded-full border-2 border-[#6b3d1a]/60" />
        {[
          [-70, -40],
          [80, -55],
          [-55, 70],
          [65, 60],
          [5, -90],
        ].map(([dx, dy]) => (
          <span
            key={`${dx}${dy}`}
            className="sp-spatter absolute left-1/2 top-1/2 w-[9%] aspect-square rounded-full bg-[#6b3d1a]/70"
            style={vars({ '--dx': `${dx * 6}%`, '--dy': `${dy * 6}%` })}
          />
        ))}
        {/* Acid etch: a dull halo that stays after the stain */}
        <span className="absolute -inset-[18%] rounded-full bg-white/25 blur-[4px] mix-blend-screen sp-splat" />
      </span>
    </span>
  );
}

/** Filmed surface: the drop beads up, then rolls off and is gone. */
function FilmSpill({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%`, width: `${r * 1.25}%` }}>
      <span className="sp-ring absolute -inset-[60%] rounded-full border-2 border-[#d9f941]/80" />
      <span
        className="sp-bead-life block aspect-square rounded-full"
        style={{
          background:
            'radial-gradient(circle at 32% 28%, rgb(255 255 255 / 0.95) 0 9%, rgb(255 255 255 / 0) 22%), radial-gradient(circle at 50% 60%, rgb(120 70 30 / 0.55), rgb(70 38 14 / 0.85) 70%, rgb(40 20 6 / 0.9))',
          boxShadow: '0 6px 10px -4px rgb(0 0 0 / 0.45), inset 0 -2px 4px rgb(255 255 255 / 0.25)',
        }}
      />
    </span>
  );
}

/** A key dragged across the surface (drawn above both halves). */
function DraggedKey({ x, y, x2, y2 }: { x: number; y: number; x2: number; y2: number }) {
  return (
    <span
      className="sp-key absolute -translate-x-1/2 -translate-y-1/2"
      style={vars({ '--x1': `${x}%`, '--y1': `${y}%`, '--x2': `${x2}%`, '--y2': `${y2}%` })}
    >
      <span className="flex w-9 h-9 items-center justify-center rounded-full bg-[#121118] text-[#ffd36e] border-2 border-white/80 shadow-[0_6px_12px_rgb(0_0_0/0.4)] -rotate-45">
        <KeyRound className="w-4 h-4" />
      </span>
    </span>
  );
}

function ScratchLines({ events, healing }: { events: ScratchEvent[]; healing: boolean }) {
  return (
    <svg aria-hidden="true" className="absolute inset-0 w-full h-full overflow-visible">
      {events.map((e) => (
          <g key={e.id} className={healing ? 'sp-heal' : 'sp-expire'}>
            {!healing && (
              <line x1={`${e.x}%`} y1={`${e.y}%`} x2={`${e.x2}%`} y2={`${e.y2}%`} pathLength={1} className="sp-draw" stroke="rgb(0 0 0 / 0.45)" strokeWidth={1.6} transform="translate(0.6 1)" />
            )}
            <line
              x1={`${e.x}%`}
              y1={`${e.y}%`}
              x2={`${e.x2}%`}
              y2={`${e.y2}%`}
              pathLength={1}
              className="sp-draw"
              stroke={healing ? 'rgb(217 249 65 / 0.9)' : 'rgb(255 255 255 / 0.9)'}
              strokeWidth={healing ? 1.5 : 2.6}
              strokeLinecap="round"
            />
          </g>
      ))}
    </svg>
  );
}

/** Film gloss, specular sweep and film edge. */
function FilmFinish() {
  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.28)_0%,rgb(255_255_255/0)_38%,rgb(255_255_255/0)_62%,rgb(255_255_255/0.18)_100%)]" />
      <div className="sp-shine absolute inset-y-0 w-1/3 bg-[linear-gradient(100deg,transparent,rgb(255_255_255/0.45),transparent)]" />
      <div className="absolute inset-3 rounded-xl border border-[#d9f941]/70 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.25)]" />
    </>
  );
}

interface Tally {
  stains: number;
  scratches: number;
  beaded: number;
  healed: number;
}

/**
 * Surface protection film — a live, real-time countertop. Coffee drops fall and keys get dragged
 * across it continuously (and on tap); the bare half stains and scratches while the filmed half
 * beads every spill off and heals every scratch. Drag the handle to move the film line.
 */
export default function SurfaceProtectionSection() {
  const { t, fmt } = useI18n();
  const s = t.home.surface;
  const [finish, setFinish] = useState<SurfaceFinish>('marble');
  const [pos, setPos] = useState(50);
  const [events, setEvents] = useState<SimEvent[]>([]);
  const [tally, setTally] = useState<Tally>({ stains: 0, scratches: 0, beaded: 0, healed: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const posRef = useRef(50);
  const nextId = useRef(1);
  const born = useRef(new Map<number, number>());
  const dragging = useRef(false);
  const touched = useRef(false);

  const movePos = useCallback((v: number) => {
    const clamped = Math.min(100, Math.max(0, v));
    posRef.current = clamped;
    setPos(clamped);
  }, []);

  const addEvent = useCallback((e: SpillDraft | ScratchDraft, permanent = false) => {
    const id = nextId.current++;
    born.current.set(id, permanent ? Infinity : performance.now());
    const bare = (e.kind === 'scratch' ? (e.x + e.x2) / 2 : e.x) < posRef.current;
    setTally((tl) =>
      e.kind === 'spill'
        ? bare
          ? { ...tl, stains: tl.stains + 1 }
          : { ...tl, beaded: tl.beaded + 1 }
        : bare
          ? { ...tl, scratches: tl.scratches + 1 }
          : { ...tl, healed: tl.healed + 1 }
    );
    setEvents((list) => [...list, { ...e, id }].slice(-MAX_EVENTS));
  }, []);

  /** Alternates auto events between the bare and filmed halves so both always have action. */
  const side = useRef(false);
  const pickX = useCallback((span: number) => {
    side.current = !side.current;
    const p = posRef.current;
    const bare: [number, number] = [5, p - 4 - span];
    const film: [number, number] = [p + 4, 95 - span];
    let [lo, hi] = side.current ? bare : film;
    if (hi <= lo) [lo, hi] = side.current ? film : bare;
    return hi > lo ? rand(lo, hi) : rand(5, 95 - span);
  }, []);

  const spill = useCallback(
    (x?: number, y = rand(14, 86), permanent = false) =>
      addEvent({ kind: 'spill', x: x ?? pickX(0), y, r: rand(2.4, 5.2) }, permanent),
    [addEvent, pickX]
  );
  const scratch = useCallback(
    (permanent = false) => {
      const len = rand(14, 24);
      const x = pickX(len);
      const y = rand(22, 78);
      addEvent({ kind: 'scratch', x, y, x2: x + len, y2: y + rand(-16, 16) }, permanent);
    },
    [addEvent, pickX]
  );

  // Real-time loop: runs only while the stage is on screen and the tab is visible.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = false;
    let seeded = false;
    let peekRaf = 0;
    const timers: number[] = [];

    const seed = () => {
      if (seeded) return;
      seeded = true;
      if (reduce) {
        spill(22, 35, true);
        spill(74, 60, true);
        scratch(true);
        return;
      }
      timers.push(window.setTimeout(() => spill(24, 38), 250));
      timers.push(window.setTimeout(() => spill(72, 58), 900));
      timers.push(window.setTimeout(() => scratch(), 1700));
      // One-time "peek" sweep of the handle so it reads as draggable.
      const start = performance.now();
      const tick = (now: number) => {
        if (touched.current) return;
        const p = Math.min(1, (now - start) / 2200);
        movePos(50 + Math.sin(p * Math.PI * 2) * 20 * (1 - p));
        if (p < 1) peekRaf = requestAnimationFrame(tick);
      };
      peekRaf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) seed();
      },
      { threshold: 0.35 }
    );
    io.observe(el);

    const running = () => visible && !document.hidden && !reduce;
    const spillTimer = window.setInterval(() => running() && spill(), SPILL_EVERY);
    const scratchTimer = window.setInterval(() => running() && scratch(), SCRATCH_EVERY);
    const sweepTimer = window.setInterval(() => {
      const now = performance.now();
      setEvents((list) => {
        const kept = list.filter((e) => now - (born.current.get(e.id) ?? 0) < EVENT_LIFETIME);
        if (kept.length === list.length) return list;
        list.forEach((e) => kept.includes(e) || born.current.delete(e.id));
        return kept;
      });
    }, 1000);

    return () => {
      io.disconnect();
      cancelAnimationFrame(peekRaf);
      timers.forEach(clearTimeout);
      clearInterval(spillTimer);
      clearInterval(scratchTimer);
      clearInterval(sweepTimer);
    };
  }, [spill, scratch, movePos]);

  /* Pointer: grab near the handle = drag the film line; anywhere else = spill coffee there. */
  const pointToPct = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      px: e.clientX - rect.left,
      width: rect.width,
    };
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const p = pointToPct(e);
    touched.current = true;
    if (Math.abs(p.px - (posRef.current / 100) * p.width) <= HANDLE_GRAB) {
      dragging.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      movePos(p.x);
    } else {
      spill(Math.min(96, Math.max(4, p.x)), Math.min(94, Math.max(6, p.y)));
    }
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = pointToPct(e);
    if (dragging.current) movePos(p.x);
    const cursor = cursorRef.current;
    if (cursor && e.pointerType === 'mouse') {
      const nearHandle = dragging.current || Math.abs(p.px - (posRef.current / 100) * p.width) <= HANDLE_GRAB;
      cursor.style.transform = `translate(${e.clientX - e.currentTarget.getBoundingClientRect().left}px, ${e.clientY - e.currentTarget.getBoundingClientRect().top}px)`;
      cursor.style.opacity = nearHandle ? '0' : '1';
      e.currentTarget.style.cursor = nearHandle ? 'ew-resize' : 'none';
    }
  };
  const endDrag = () => {
    dragging.current = false;
  };
  const onPointerLeave = () => {
    if (cursorRef.current) cursorRef.current.style.opacity = '0';
  };
  const onHandleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') movePos(posRef.current - step);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') movePos(posRef.current + step);
    else if (e.key === 'Home') movePos(0);
    else if (e.key === 'End') movePos(100);
    else return;
    touched.current = true;
    e.preventDefault();
  };

  const filmShare = 100 - pos;
  const spills = events.filter((e): e is SpillEvent => e.kind === 'spill');
  const scratches = events.filter((e): e is ScratchEvent => e.kind === 'scratch');

  return (
    <section id="surface-protection" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      {/* Header */}
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-8 sm:mb-10" data-reveal>
        <div className="lg:col-span-7">
          <span className="inline-block px-3 py-1 rounded-md bg-[#f45b9a] text-[#121118] border-2 border-black font-mono font-extrabold text-[10px] sm:text-[11px] uppercase shadow-[2px_2px_0px_#000]">
            {s.badge}
          </span>
          <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-5xl text-fg leading-[1.02] tracking-tight">
            {s.title} <span className="text-pink">{s.titleAccent}</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm text-fg-dim leading-relaxed">{s.intro}</p>
        </div>

        {/* Finish picker — segmented control with live swatches */}
        <div className="lg:col-span-5 lg:justify-self-end">
          <p className="mb-2 font-mono font-bold text-[11px] uppercase tracking-wider text-fg-muted">{s.finishLabel}</p>
          <div role="radiogroup" aria-label={s.finishLabel} className="inline-flex gap-1 p-1 rounded-2xl bg-surface border-2 border-black shadow-[3px_3px_0_#000]">
            {FINISH_ORDER.map((f) => {
              const selected = finish === f;
              return (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setFinish(f)}
                  className={`flex items-center gap-2 ps-1.5 pe-4 py-1.5 rounded-xl font-extrabold text-xs transition-colors duration-200 cursor-pointer ${
                    selected ? 'bg-[#121118] text-white' : 'text-fg hover:bg-surface-2'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg border ${selected ? 'border-white/40' : 'border-black/20'}`}
                    style={{ background: SWATCH[f] }}
                  />
                  {s.finishes[f]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live stage */}
      <div dir="ltr" className="relative rounded-[28px] border-2 border-black shadow-[8px_8px_0_#000] overflow-hidden bg-[#121118]" data-reveal>
        <div
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={onPointerLeave}
          className="relative aspect-[4/3] sm:aspect-[16/8] lg:aspect-[21/9] select-none touch-pan-y overflow-hidden"
        >
          {/* Filmed (full width) */}
          <div aria-hidden="true" className="absolute inset-0">
            <SurfaceTexture key={`on-${finish}`} finish={finish} />
            {spills.map((e) => (
              <FilmSpill key={e.id} x={e.x} y={e.y} r={e.r} />
            ))}
            <ScratchLines events={scratches} healing />
            <FilmFinish />
          </div>
          {/* Bare (clipped to the left of the handle) */}
          <div aria-hidden="true" className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <SurfaceTexture key={`off-${finish}`} finish={finish} />
            {spills.map((e) => (
              <BareSpill key={e.id} x={e.x} y={e.y} r={e.r} />
            ))}
            <ScratchLines events={scratches} healing={false} />
            <div className="absolute inset-0 bg-[rgb(40_30_20/0.08)] mix-blend-multiply" />
          </div>
          {/* Things in the air: falling drops and dragged keys (same on both sides) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {spills.map((e) => (
              <FallingDrop key={e.id} x={e.x} y={e.y} r={e.r} />
            ))}
            {scratches.map((e) => (
              <DraggedKey key={e.id} x={e.x} y={e.y} x2={e.x2} y2={e.y2} />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_80px_rgb(0_0_0/0.35)]" />

          {/* Side chips with live tallies */}
          <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 transition-opacity duration-300" style={{ opacity: pos > 22 ? 1 : 0 }}>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f27438] text-[#121118] border-2 border-black font-mono font-extrabold text-[10px] sm:text-[11px] uppercase shadow-[2px_2px_0_#000]">
              <ShieldOff className="w-3.5 h-3.5" /> {s.filmOff}
            </span>
          </div>
          <div className="pointer-events-none absolute top-3 right-3 sm:top-4 sm:right-4 transition-opacity duration-300" style={{ opacity: filmShare > 22 ? 1 : 0 }}>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#d9f941] text-[#121118] border-2 border-black font-mono font-extrabold text-[10px] sm:text-[11px] uppercase shadow-[2px_2px_0_#000]">
              <ShieldCheck className="w-3.5 h-3.5" /> {s.filmOn}
            </span>
          </div>

          {/* Live indicator */}
          <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur text-white font-mono font-bold text-[10px] uppercase tracking-wider">
            <span className="relative flex w-2 h-2">
              <span className="absolute inset-0 rounded-full bg-[#f45b9a] animate-ping" />
              <span className="relative w-2 h-2 rounded-full bg-[#f45b9a]" />
            </span>
            {s.liveBadge}
          </span>

          {/* Handle (keyboard-operable slider) */}
          <div className="absolute inset-y-0 -translate-x-1/2 pointer-events-none" style={{ left: `${pos}%` }}>
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-white shadow-[0_0_0_1.5px_#000]" />
            <div
              role="slider"
              tabIndex={0}
              aria-label={s.compareLabel}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(pos)}
              aria-valuetext={`${s.filmOff} ${Math.round(pos)}% · ${s.filmOn} ${Math.round(filmShare)}%`}
              onKeyDown={onHandleKey}
              className="pointer-events-auto absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white border-2 border-black shadow-[3px_3px_0_#000] flex items-center justify-center text-[#121118] cursor-ew-resize outline-none focus-visible:ring-4 focus-visible:ring-[#d9f941]"
            >
              <ChevronsLeftRight className="w-5 h-5" strokeWidth={2.5} />
            </div>
          </div>

          {/* Coffee-cup cursor (mouse only) */}
          <span ref={cursorRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-150">
            <span className="flex -translate-x-1/2 -translate-y-[130%] items-center justify-center w-9 h-9 rounded-full bg-[#121118] text-[#ffd36e] border-2 border-white shadow-lg">
              <Coffee className="w-4 h-4" />
            </span>
          </span>
        </div>

        {/* Live tally bar */}
        <div data-theme-scope="dark" className="grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6 py-3 border-t-2 border-black text-white">
          <div dir="auto" className="min-w-0">
            <p className="flex items-center gap-2 text-[11px] sm:text-xs text-white/60">
              <span className="w-2 h-2 shrink-0 rounded-full bg-[#f27438]" />
              <span className="truncate">{s.statusOff}</span>
            </p>
            <p className="mt-0.5 font-mono font-extrabold text-[11px] sm:text-sm text-[#f27438] tabular-nums">
              <span className="block sm:inline">{fmt(s.liveStains, { n: tally.stains })}</span>
              <span className="hidden sm:inline"> · </span>
              <span className="block sm:inline">{fmt(s.liveScratches, { n: tally.scratches })}</span>
            </p>
          </div>
          <p dir="auto" className="hidden md:block font-mono text-[10px] uppercase tracking-wider text-white/40 text-center max-w-[220px]">
            {s.tapHint}
          </p>
          <div dir="auto" className="min-w-0 text-end">
            <p className="flex items-center justify-end gap-2 text-[11px] sm:text-xs text-white/60">
              <span className="truncate">{s.statusOn}</span>
              <span className="w-2 h-2 shrink-0 rounded-full bg-[#d9f941]" />
            </p>
            <p className="mt-0.5 font-mono font-extrabold text-[11px] sm:text-sm text-[#d9f941] tabular-nums">
              <span className="block sm:inline">{fmt(s.liveBeaded, { n: tally.beaded })}</span>
              <span className="hidden sm:inline"> · </span>
              <span className="block sm:inline">{fmt(s.liveHealed, { n: tally.healed })}</span>
            </p>
          </div>
        </div>
      </div>
      <p className="mt-3 md:hidden text-center font-mono text-[10px] uppercase tracking-wider text-fg-muted">{s.tapHint}</p>
      <p className="sr-only">{s.sceneLabel}</p>

      {/* Benefits + CTA */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {s.points.map((point, i) => {
          const Icon = POINT_ICONS[i];
          return (
            <div key={point} className="flex items-start gap-3 p-4 rounded-2xl bg-surface border-2 border-black shadow-[3px_3px_0_#000] transition-transform hover:-translate-y-0.5" data-reveal>
              <span className="w-10 h-10 shrink-0 rounded-xl bg-[#f45b9a] border-2 border-black flex items-center justify-center text-[#121118]">
                <Icon className="w-5 h-5" />
              </span>
              <p className="text-sm text-fg-soft leading-snug pt-0.5">{point}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-6 flex justify-center sm:justify-start">
        <SiteLink
          href={ROUTES.service('surface-protection-film')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#f45b9a] hover:bg-white text-[#121118] font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000] hover:shadow-[2px_2px_0_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
        >
          {s.cta} <span className="inline-block rtl:-scale-x-100">→</span>
        </SiteLink>
      </div>
    </section>
  );
}
