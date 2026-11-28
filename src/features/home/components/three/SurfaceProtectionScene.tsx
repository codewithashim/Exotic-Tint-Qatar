'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gsap } from '@/lib/gsap';
import { BRAND, canvasTexture, createStage, radialGlowTexture } from './stage';

export type SurfaceFinish = 'marble' | 'steel' | 'wood';

interface SurfaceProtectionSceneProps {
  finish: SurfaceFinish;
  filmOn: boolean;
}

interface SceneApi {
  setFinish: (finish: SurfaceFinish) => void;
  setFilm: (on: boolean) => void;
}

const SLAB_W = 4;
const SLAB_D = 2.6;
const SLAB_H = 0.32;
const TOP = SLAB_H / 2;
const MAX_MARKS = 7;

// ---------------------------------------------------------------- procedural finishes
function marbleTexture() {
  return canvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#e9e6df';
    ctx.fillRect(0, 0, s, s);
    ctx.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const gold = i % 6 === 0;
      ctx.strokeStyle = gold ? 'rgba(176,132,60,0.8)' : `rgba(70,70,82,${0.18 + Math.random() * 0.4})`;
      ctx.lineWidth = gold ? 2.6 : 0.8 + Math.random() * 3;
      ctx.beginPath();
      let x = Math.random() * s;
      let y = -20;
      ctx.moveTo(x, y);
      while (y < s + 20) {
        const nx = x + (Math.random() - 0.35) * 70;
        const ny = y + 30 + Math.random() * 50;
        ctx.quadraticCurveTo(x + (Math.random() - 0.5) * 60, (y + ny) / 2, nx, ny);
        x = nx;
        y = ny;
      }
      ctx.stroke();
    }
  });
}

function steelTexture() {
  return canvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#b9bec7';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${Math.random() * 0.2})` : `rgba(0,0,0,${Math.random() * 0.12})`;
      ctx.fillRect(0, y, s, 1);
    }
  });
}

function woodTexture() {
  return canvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#8b5a34';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 70; i++) {
      const y0 = (i / 70) * s;
      const amp = 4 + Math.random() * 10;
      const freq = 0.006 + Math.random() * 0.01;
      ctx.strokeStyle = `rgba(${i % 3 ? '60,32,14' : '170,115,70'},${0.15 + Math.random() * 0.3})`;
      ctx.lineWidth = 1 + Math.random() * 2.5;
      ctx.beginPath();
      for (let x = 0; x <= s; x += 8) {
        const y = y0 + Math.sin(x * freq + i) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });
}

const FINISHES: Record<SurfaceFinish, { make: () => THREE.Texture; metalness: number; roughness: number; clearcoat: number }> = {
  marble: { make: marbleTexture, metalness: 0, roughness: 0.18, clearcoat: 0.6 },
  steel: { make: steelTexture, metalness: 1, roughness: 0.32, clearcoat: 0 },
  wood: { make: woodTexture, metalness: 0, roughness: 0.55, clearcoat: 0.25 },
};

/**
 * A countertop slab (marble / brushed steel / wood) with a clear protection film. Coffee drops and
 * a sliding key hit the surface on a loop: with the film they bead off and scratches self-heal,
 * without it they leave stains and scratches.
 */
export default function SurfaceProtectionScene({ finish, filmOn }: SurfaceProtectionSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<SceneApi | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const stage = createStage(host, { designAspect: 1.3, fov: 32 });
    if (!stage) return;
    const { scene, camera, pointer } = stage;

    const root = new THREE.Group();
    scene.add(root);
    const slabGroup = new THREE.Group();
    root.add(slabGroup);

    // ------------------------------------------------------------ slab
    const textures = new Map<SurfaceFinish, THREE.Texture>();
    const getTexture = (f: SurfaceFinish) => {
      if (!textures.has(f)) textures.set(f, FINISHES[f].make());
      return textures.get(f)!;
    };
    const slabMat = new THREE.MeshPhysicalMaterial({
      map: getTexture('marble'),
      roughness: 0.18,
      clearcoat: 0.6,
      envMapIntensity: 0.7,
    });
    const slab = new THREE.Mesh(new RoundedBoxGeometry(SLAB_W, SLAB_H, SLAB_D, 4, 0.07), slabMat);
    slabGroup.add(slab);

    const glowTex = radialGlowTexture();
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 4.2),
      new THREE.MeshBasicMaterial({ map: glowTex, color: 0x000000, transparent: true, opacity: 0.45, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -TOP - 0.35;
    root.add(shadow);

    // ------------------------------------------------------------ film
    const film = new THREE.Group();
    const filmMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
      roughness: 0.02,
      clearcoat: 1,
      envMapIntensity: 1.2,
      depthWrite: false,
    });
    const filmSheet = new THREE.Mesh(new THREE.PlaneGeometry(SLAB_W - 0.12, SLAB_D - 0.12), filmMat);
    filmSheet.rotation.x = -Math.PI / 2;
    const outlineMat = new THREE.LineBasicMaterial({ color: BRAND.lime, transparent: true, opacity: 0.9 });
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(filmSheet.geometry), outlineMat);
    outline.rotation.x = -Math.PI / 2;
    film.add(filmSheet, outline);
    film.position.y = TOP + 0.006;
    slabGroup.add(film);

    const sheenMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(0.8, SLAB_D * 1.3), sheenMat);
    sheen.rotation.x = -Math.PI / 2;
    sheen.position.set(-SLAB_W / 2, TOP + 0.012, 0);
    slabGroup.add(sheen);

    // ------------------------------------------------------------ hazards
    const coffeeMat = new THREE.MeshPhysicalMaterial({ color: 0x4a2612, roughness: 0.1, clearcoat: 1 });
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 24), coffeeMat);
    drop.visible = false;
    slabGroup.add(drop);

    const key = new THREE.Group();
    const keyMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.25 });
    const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 12, 32), keyMat);
    keyRing.rotation.x = Math.PI / 2;
    const keyBlade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.08), keyMat);
    keyBlade.position.x = 0.32;
    key.add(keyRing, keyBlade);
    key.visible = false;
    slabGroup.add(key);

    const ringMat = new THREE.MeshBasicMaterial({ color: BRAND.lime, transparent: true, opacity: 0, side: THREE.DoubleSide });
    const splashRing = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 48), ringMat);
    splashRing.rotation.x = -Math.PI / 2;
    slabGroup.add(splashRing);

    const stainTex = canvasTexture(128, (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.1, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(70,35,12,0.85)');
      g.addColorStop(0.75, 'rgba(90,45,15,0.65)');
      g.addColorStop(0.92, 'rgba(60,28,8,0.9)');
      g.addColorStop(1, 'rgba(60,28,8,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    });
    const marks: THREE.Mesh[] = [];
    const addMark = (mesh: THREE.Mesh) => {
      marks.push(mesh);
      slabGroup.add(mesh);
      if (marks.length > MAX_MARKS) removeMark(marks.shift()!);
    };
    const removeMark = (mesh: THREE.Mesh) => {
      gsap.killTweensOf([mesh.scale, mesh.material]);
      slabGroup.remove(mesh);
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    };
    const makeStain = (x: number, z: number) => {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(0.3, 32),
        new THREE.MeshBasicMaterial({ map: stainTex, transparent: true, depthWrite: false })
      );
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = Math.random() * Math.PI;
      m.position.set(x, TOP + 0.003, z);
      return m;
    };
    const makeScratch = (z: number, color: number) => {
      const geo = new THREE.PlaneGeometry(1.6, 0.018);
      geo.translate(0.8, 0, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false }));
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = (Math.random() - 0.5) * 0.25;
      m.position.set(-0.9, TOP + 0.004, z);
      return m;
    };

    // ------------------------------------------------------------ state
    let protectedNow = true;
    let finishNow: SurfaceFinish = 'marble';
    const initialized = { film: false, finish: false };
    let loop: gsap.core.Timeline | gsap.core.Tween | null = null;
    let hazardIndex = 0;

    const clearMarks = (animate: boolean) => {
      const old = marks.splice(0);
      if (!animate) return old.forEach(removeMark);
      old.forEach((m) => gsap.to(m.material, { opacity: 0, duration: 0.5, onComplete: () => removeMark(m) }));
    };

    const playDrop = () => {
      const x = (Math.random() - 0.5) * (SLAB_W - 1.2);
      const z = (Math.random() - 0.5) * (SLAB_D - 0.9);
      const surfaceY = TOP + (protectedNow ? 0.12 : 0.09);
      drop.visible = true;
      drop.scale.set(1, 1, 1);
      drop.position.set(x, 2.6, z);
      const tl = gsap.timeline();
      tl.to(drop.position, { y: surfaceY, duration: 0.55, ease: 'power2.in' });
      if (protectedNow) {
        // Beads on the film and rolls off — the surface stays untouched.
        tl.to(drop.scale, { x: 1.35, y: 0.6, z: 1.35, duration: 0.1, yoyo: true, repeat: 1 })
          .set(splashRing.position, { x, y: TOP + 0.015, z }, '<')
          .fromTo(splashRing.scale, { x: 0.5, y: 0.5 }, { x: 3.2, y: 3.2, duration: 0.7, ease: 'power2.out' }, '<')
          .fromTo(ringMat, { opacity: 0.95 }, { opacity: 0, duration: 0.7 }, '<')
          .to(drop.position, { x: x + (x > 0 ? 2.6 : -2.6), duration: 0.8, ease: 'power1.in' }, '-=0.45')
          .to(drop.position, { y: -1.6, duration: 0.5, ease: 'power2.in' }, '-=0.25')
          .set(drop, { visible: false });
      } else {
        // Splats and soaks in — a stain is left behind.
        const stain = makeStain(x, z);
        stain.scale.setScalar(0.2);
        tl.to(drop.scale, { x: 2, y: 0.08, z: 2, duration: 0.18, ease: 'power2.out' })
          .call(() => addMark(stain))
          .to(stain.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'power2.out' }, '<')
          .set(drop, { visible: false }, '-=0.6');
      }
      return tl;
    };

    const playKey = () => {
      const z = (Math.random() - 0.5) * (SLAB_D - 1);
      key.visible = true;
      key.position.set(-SLAB_W / 2 - 0.8, TOP + 0.6, z);
      key.rotation.set(0, Math.random() * 0.4, 0);
      const scratch = makeScratch(z, protectedNow ? 0xffffff : 0x2a2a2a);
      scratch.scale.x = 0.0001;
      const tl = gsap.timeline();
      tl.to(key.position, { x: -0.9, y: TOP + 0.04, duration: 0.45, ease: 'power2.in' })
        .call(() => addMark(scratch))
        .to(key.position, { x: 0.7, duration: 0.7, ease: 'power1.out' })
        .to(scratch.scale, { x: 1, duration: 0.7, ease: 'power1.out' }, '<')
        .to(key.position, { y: TOP + 1.4, x: 1.8, duration: 0.4, ease: 'power2.in' })
        .set(key, { visible: false });
      if (protectedNow) {
        // Self-healing top layer: the light scratch fades away.
        tl.to(scratch.material, { opacity: 0, duration: 1.1, ease: 'power1.in' }, '-=0.2');
      }
      return tl;
    };

    const scheduleNext = (delay: number) => {
      loop = gsap.delayedCall(delay, () => {
        if (!stage.isVisible()) return scheduleNext(0.8);
        const tl = hazardIndex++ % 3 === 2 ? playKey() : playDrop();
        loop = tl;
        tl.eventCallback('onComplete', () => scheduleNext(0.7));
      });
    };

    /** Reduced motion: no loop — the unprotected state just shows its damage. */
    const showStaticDamage = () => {
      clearMarks(false);
      if (protectedNow) return;
      addMark(makeStain(-0.9, 0.3));
      addMark(makeStain(0.8, -0.4));
      addMark(makeScratch(0.6, 0x2a2a2a));
    };

    const setFilm = (on: boolean) => {
      protectedNow = on;
      if (!initialized.film || stage.reduceMotion) {
        initialized.film = true;
        film.visible = on;
        film.position.y = TOP + 0.006;
        if (stage.reduceMotion) showStaticDamage();
        return;
      }
      gsap.killTweensOf([film.position, film.rotation, filmMat, outlineMat, sheen.position, sheenMat]);
      if (on) {
        clearMarks(true);
        film.visible = true;
        gsap
          .timeline()
          .fromTo(film.position, { y: TOP + 1.3 }, { y: TOP + 0.006, duration: 0.6, ease: 'power3.in' })
          .fromTo(film.rotation, { z: 0.18 }, { z: 0, duration: 0.6, ease: 'power3.in' }, '<')
          .fromTo([filmMat, outlineMat], { opacity: 0 }, { opacity: (i: number) => (i === 0 ? 0.14 : 0.9), duration: 0.3 }, '<')
          .fromTo(sheen.position, { x: -SLAB_W / 2 }, { x: SLAB_W / 2, duration: 0.6, ease: 'power2.inOut' })
          .fromTo(sheenMat, { opacity: 0 }, { opacity: 0.7, duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 0.2 }, '<');
      } else {
        gsap
          .timeline()
          .to(film.rotation, { z: -0.25, duration: 0.5, ease: 'power2.in' })
          .to(film.position, { y: TOP + 1.6, duration: 0.5, ease: 'power2.in' }, '<')
          .to([filmMat, outlineMat], { opacity: 0, duration: 0.4 }, '-=0.25')
          .set(film, { visible: false });
      }
    };

    const applyFinish = (f: SurfaceFinish) => {
      const spec = FINISHES[f];
      slabMat.map = getTexture(f);
      slabMat.metalness = spec.metalness;
      slabMat.roughness = spec.roughness;
      slabMat.clearcoat = spec.clearcoat;
      slabMat.needsUpdate = true;
    };

    const setFinish = (f: SurfaceFinish) => {
      if (f === finishNow && initialized.finish) return;
      finishNow = f;
      if (!initialized.finish || stage.reduceMotion) {
        initialized.finish = true;
        applyFinish(f);
        if (stage.reduceMotion) showStaticDamage();
        return;
      }
      gsap.killTweensOf(slabGroup.rotation);
      gsap
        .timeline()
        .to(slabGroup.rotation, { x: Math.PI / 2, duration: 0.35, ease: 'power2.in' })
        .call(() => {
          clearMarks(false);
          applyFinish(f);
        })
        .fromTo(slabGroup.rotation, { x: -Math.PI / 2 }, { x: 0, duration: 0.55, ease: 'back.out(1.6)' });
    };

    apiRef.current = { setFilm, setFinish };
    if (!stage.reduceMotion) scheduleNext(1.2);

    camera.position.set(0, 3.6, 7.4);
    const look = new THREE.Vector3(0, -0.15, 0);

    stage.onFrame((time) => {
      root.rotation.y = pointer.x * 0.35 + (stage.reduceMotion ? 0 : Math.sin(time * 0.3) * 0.18);
      root.rotation.x = -pointer.y * 0.08;
      camera.lookAt(look);
    });

    return () => {
      loop?.kill();
      gsap.killTweensOf([drop.position, drop.scale, key.position, splashRing.scale, ringMat, slabGroup.rotation]);
      gsap.killTweensOf([film.position, film.rotation, filmMat, outlineMat, sheen.position, sheenMat]);
      clearMarks(false);
      textures.forEach((tex) => tex.dispose());
      stainTex.dispose();
      apiRef.current = null;
      stage.dispose();
    };
  }, []);

  useEffect(() => {
    apiRef.current?.setFinish(finish);
  }, [finish]);

  useEffect(() => {
    apiRef.current?.setFilm(filmOn);
  }, [filmOn]);

  return <div ref={hostRef} className="absolute inset-0" />;
}
