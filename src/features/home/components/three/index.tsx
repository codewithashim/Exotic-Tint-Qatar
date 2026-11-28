'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/*
 * Three.js scenes are client-only and code-split: the `three` chunk is downloaded only when a
 * 3D section gets close to the viewport (see `SceneViewport`), never during the initial page load.
 */
export const HowItWorksScene = dynamic(() => import('./HowItWorksScene'), { ssr: false });
export const SmartGlassScene = dynamic(() => import('./SmartGlassScene'), { ssr: false });
export const SurfaceProtectionScene = dynamic(() => import('./SurfaceProtectionScene'), { ssr: false });
export type { SurfaceFinish } from './SurfaceProtectionScene';

interface SceneViewportProps {
  /** Accessible description of the visual (the canvas itself is aria-hidden). */
  label: string;
  className?: string;
  children: ReactNode;
}

/**
 * Framed box for a 3D scene. Its children (the lazy scene) mount once the box is within ~600px of
 * the viewport; until then — and if WebGL is unavailable — the decorative backdrop shows instead.
 */
export function SceneViewport({ label, className = '', children }: SceneViewportProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      data-theme-scope="dark"
      className={`relative overflow-hidden rounded-3xl border-2 border-black shadow-[6px_6px_0px_#000] bg-[radial-gradient(ellipse_at_top,#2b2840_0%,#121118_70%)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.04)_1px,transparent_1px)] [background-size:32px_32px]"
      />
      {near ? children : null}
    </div>
  );
}
