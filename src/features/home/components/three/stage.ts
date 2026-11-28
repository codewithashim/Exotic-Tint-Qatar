'use client';

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MOTION_QUERIES, gsap } from '@/lib/gsap';

/** Brand colours as linear-space-ready hex numbers (same in light and dark theme). */
export const BRAND = {
  lime: 0xd9f941,
  mint: 0x6ee7b7,
  tangerine: 0xf27438,
  pink: 0xf45b9a,
  violet: 0xa78bfa,
  ink: 0x121118,
  frame: 0x23222e,
} as const;

export interface StageOptions {
  fov?: number;
  /** Width / height the scene is composed for; narrower canvases zoom out to keep it in frame. */
  designAspect?: number;
}

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  keyLight: THREE.DirectionalLight;
  /** Eased pointer position over the canvas in [-1, 1] (stays 0 with reduced motion / touch). */
  pointer: { x: number; y: number };
  reduceMotion: boolean;
  isVisible: () => boolean;
  /** Called every rendered frame (only while the canvas is on screen). */
  onFrame: (fn: (time: number, delta: number) => void) => void;
  dispose: () => void;
}

/**
 * Shared Three.js plumbing for the home-page 3D sections: transparent canvas (works on both
 * themes), capped pixel ratio, studio reflections, resize handling, a render loop driven by the
 * GSAP ticker that only runs while the canvas is visible, pointer parallax and full disposal.
 * Returns null when WebGL is not available — callers simply keep their static fallback.
 */
export function createStage(container: HTMLElement, options: StageOptions = {}): Stage | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const reduceMotion = window.matchMedia(MOTION_QUERIES.reduce).matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(options.fov ?? 35, 1, 0.1, 100);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTexture = pmrem.fromScene(room, 0.04).texture;
  scene.environment = envTexture;
  room.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });

  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2833, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(4, 6, 5);
  scene.add(key);

  // ---------------------------------------------------------------- resize
  const designAspect = options.designAspect ?? 1.3;
  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.zoom = Math.min(1, camera.aspect / designAspect);
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  // ---------------------------------------------------------------- visibility
  let visible = false;
  const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { rootMargin: '120px' });
  io.observe(container);

  // ---------------------------------------------------------------- pointer
  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  const onPointerMove = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    target.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    target.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onPointerLeave = () => {
    target.x = 0;
    target.y = 0;
  };
  const trackPointer = finePointer && !reduceMotion;
  if (trackPointer) {
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);
  }

  // ---------------------------------------------------------------- loop
  const frameFns: Array<(time: number, delta: number) => void> = [];
  const tick = (time: number, deltaMs: number) => {
    if (!visible) return;
    const delta = Math.min(deltaMs / 1000, 0.1);
    pointer.x += (target.x - pointer.x) * Math.min(1, delta * 4);
    pointer.y += (target.y - pointer.y) * Math.min(1, delta * 4);
    for (const fn of frameFns) fn(time, delta);
    renderer.render(scene, camera);
  };
  gsap.ticker.add(tick);

  return {
    scene,
    camera,
    renderer,
    keyLight: key,
    pointer,
    reduceMotion,
    isVisible: () => visible,
    onFrame: (fn) => frameFns.push(fn),
    dispose: () => {
      gsap.ticker.remove(tick);
      resizeObserver.disconnect();
      io.disconnect();
      if (trackPointer) {
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerleave', onPointerLeave);
      }
      disposeObject(scene);
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

/** Frees every geometry, material and texture under `root`. */
export function disposeObject(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    mesh.geometry?.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) value.dispose();
      }
      material.dispose();
    }
  });
}

/** Draws into a 2D canvas and wraps it as an sRGB texture. */
export function canvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  height = size
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Soft radial glow (white centre → transparent edge), tinted by the material colour. */
export function radialGlowTexture(): THREE.CanvasTexture {
  return canvasTexture(128, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}
