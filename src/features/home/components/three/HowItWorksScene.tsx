'use client';

import { useEffect, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gsap } from '@/lib/gsap';
import { STATION_REACH, STATION_X, TRACK_END, TRACK_START } from './how-it-works-track';
import { BRAND, createStage } from './stage';

interface HowItWorksSceneProps {
  /** Scroll progress 0 → 1 written by the section's ScrollTrigger (read every frame). */
  progress: RefObject<number>;
}

const STATION_COLORS = [BRAND.lime, BRAND.mint, BRAND.tangerine, BRAND.pink];
const ROLL_R = 0.34;
const STATION_Z = -0.55;
const TRACK_Z = 1.55;
const INACTIVE = new THREE.Color(0x4a4857);

// ---------------------------------------------------------------- toon look
function toonGradient() {
  const data = new Uint8Array([90, 170, 255]);
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

const OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide });

/** Neo-brutalist black outline: an inverted, slightly larger copy of every mesh under `root`. */
function outline(root: THREE.Object3D, thickness = 0.045) {
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => {
    if (o instanceof THREE.Mesh && !o.userData.isOutline && !o.userData.noOutline) meshes.push(o);
  });
  for (const mesh of meshes) {
    mesh.geometry.computeBoundingSphere();
    const r = mesh.geometry.boundingSphere?.radius || 1;
    const shell = new THREE.Mesh(mesh.geometry, OUTLINE_MAT);
    shell.userData.isOutline = true;
    shell.scale.setScalar(1 + thickness / r);
    mesh.add(shell);
  }
  return root;
}

/**
 * "Roll the film": a tint-film roll travels down a track, unrolling dark film behind it, and
 * wakes up four step stations as it passes — 1 message/call, 2 survey samples,
 * 3 install (window + squeegee), 4 warranty shield. Cel-shaded with black outlines to match the
 * site's sticker style. Wide canvases show the whole track; narrow ones follow the roll.
 */
export default function HowItWorksScene({ progress }: HowItWorksSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const stage = createStage(host, { designAspect: 0.5, fov: 32 });
    if (!stage) return;
    const { scene, camera, pointer } = stage;
    const gradientMap = toonGradient();
    const toon = (color: number) => new THREE.MeshToonMaterial({ color, gradientMap });
    const rbox = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);

    const root = new THREE.Group();
    scene.add(root);

    // ------------------------------------------------------------ track
    const trackLen = TRACK_END - TRACK_START + 0.8;
    const track = new THREE.Mesh(rbox(trackLen, 0.24, 1.5, 0.08), toon(0x2a2836));
    track.position.set(0, -0.12, TRACK_Z);
    root.add(outline(track, 0.05));
    const tickMat = new THREE.MeshBasicMaterial({ color: BRAND.lime });
    for (let x = TRACK_START; x <= TRACK_END; x += 0.8) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.18), tickMat);
      tick.position.set(x, 0.005, TRACK_Z + 0.62);
      root.add(tick);
    }

    // film strip unrolled behind the roll (anchored at the track start)
    const stripLen = TRACK_END - TRACK_START;
    const stripGeo = new THREE.PlaneGeometry(stripLen, 1.1);
    stripGeo.translate(stripLen / 2, 0, 0);
    const strip = new THREE.Mesh(
      stripGeo,
      new THREE.MeshStandardMaterial({ color: 0x0d1b2b, metalness: 0.5, roughness: 0.18, envMapIntensity: 1.6 })
    );
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(TRACK_START, 0.012, TRACK_Z);
    strip.scale.x = 0.0001;
    root.add(strip);
    const stripEdgeGeo = new THREE.BoxGeometry(stripLen, 0.02, 0.05);
    stripEdgeGeo.translate(stripLen / 2, 0, 0);
    const stripEdge = new THREE.Mesh(stripEdgeGeo, tickMat);
    stripEdge.position.set(TRACK_START, 0.02, TRACK_Z - 0.55);
    stripEdge.scale.x = 0.0001;
    root.add(stripEdge);

    // ------------------------------------------------------------ the film roll
    const rollPivot = new THREE.Group();
    const rollSpin = new THREE.Group();
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(ROLL_R, ROLL_R, 1.3, 28), [
      toon(0x16263a),
      toon(BRAND.lime),
      toon(BRAND.lime),
    ]);
    roll.rotation.x = Math.PI / 2;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.42, 16), toon(0xf6f5f0));
    core.rotation.x = Math.PI / 2;
    rollSpin.add(roll, core);
    // a stripe so the rolling is visible
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 1.31), tickMat);
    stripe.position.y = ROLL_R + 0.005;
    stripe.userData.noOutline = true;
    rollSpin.add(stripe);
    outline(rollSpin, 0.04);
    rollPivot.add(rollSpin);
    rollPivot.position.set(TRACK_START, ROLL_R, TRACK_Z);
    root.add(rollPivot);

    // ------------------------------------------------------------ stations
    interface Station {
      group: THREE.Group;
      prop: THREE.Group;
      tintMats: THREE.MeshToonMaterial[];
      colors: THREE.Color[];
      active: boolean;
      idle: (time: number) => void;
    }
    const stations: Station[] = [];

    const makeStation = (i: number, prop: THREE.Group, idle: (time: number) => void) => {
      const group = new THREE.Group();
      group.position.set(STATION_X[i], 0, STATION_Z);
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.08, 0.42, 40), toon(STATION_COLORS[i]));
      plinth.position.y = 0.21;
      group.add(outline(plinth, 0.05));
      prop.position.y = 0.42;
      group.add(prop);
      root.add(group);
      // every toon material that should "light up" in the station colour scheme
      const tintMats: THREE.MeshToonMaterial[] = [plinth.material as THREE.MeshToonMaterial];
      prop.traverse((o) => {
        if (o instanceof THREE.Mesh && !o.userData.isOutline && o.material instanceof THREE.MeshToonMaterial) {
          if (!tintMats.includes(o.material)) tintMats.push(o.material);
        }
      });
      const colors = tintMats.map((m) => m.color.clone());
      tintMats.forEach((m) => m.color.copy(INACTIVE));
      prop.scale.setScalar(0.82);
      stations.push({ group, prop, tintMats, colors, active: false, idle });
    };

    // 1 — phone + chat bubble
    {
      const prop = new THREE.Group();
      const phone = new THREE.Group();
      const body = new THREE.Mesh(rbox(0.82, 1.5, 0.14, 0.1), toon(0x23222e));
      const screen = new THREE.Mesh(rbox(0.68, 1.26, 0.02, 0.06), toon(BRAND.lime));
      screen.position.z = 0.075;
      screen.userData.noOutline = true;
      phone.add(body, screen);
      phone.position.set(-0.15, 0.85, 0);
      phone.rotation.set(-0.1, 0.35, -0.12);
      const bubble = new THREE.Group();
      const blob = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 20), toon(0xffffff));
      blob.scale.set(1.25, 0.85, 0.5);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 12), toon(0xffffff));
      tail.position.set(-0.32, -0.35, 0);
      tail.rotation.z = -0.7;
      bubble.add(blob, tail);
      const dotMat = toon(0x121118);
      for (let d = 0; d < 3; d++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), dotMat);
        dot.position.set(-0.2 + d * 0.2, 0, 0.2);
        dot.userData.noOutline = true;
        bubble.add(dot);
      }
      bubble.position.set(0.55, 1.85, 0.2);
      prop.add(outline(phone), outline(bubble));
      makeStation(0, prop, (t) => {
        bubble.position.y = 1.85 + Math.sin(t * 2.4) * 0.08;
        bubble.children.slice(2).forEach((dot, d) => (dot.position.y = Math.max(0, Math.sin(t * 6 - d * 0.8)) * 0.08));
      });
    }

    // 2 — fan of film samples (light → dark tint)
    {
      const prop = new THREE.Group();
      const shades = [0xe6f6ff, 0x9fc3dd, 0x4f7a9a, 0x1c2f45];
      const fan = new THREE.Group();
      shades.forEach((shade, s) => {
        const geo = rbox(0.62, 1.5, 0.05, 0.04);
        geo.translate(0, 0.75, 0);
        const card = new THREE.Mesh(geo, toon(shade));
        card.position.z = s * 0.06;
        card.rotation.z = 0.55 - s * 0.36;
        card.userData.baseRot = card.rotation.z;
        fan.add(card);
      });
      fan.position.y = 0.05;
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.4, 16), toon(0x121118));
      pin.rotation.x = Math.PI / 2;
      pin.position.set(0, 0.12, 0.1);
      prop.add(outline(fan, 0.035), outline(pin));
      makeStation(1, prop, (t) => {
        fan.children.forEach((card) => (card.rotation.z = card.userData.baseRot * (1 + Math.sin(t * 1.6) * 0.12)));
      });
    }

    // 3 — window + squeegee
    {
      const prop = new THREE.Group();
      const frame = new THREE.Group();
      const frameMat = toon(0x23222e);
      for (const [x, y, w, h] of [
        [0, 1.72, 1.5, 0.12],
        [0, 0.28, 1.5, 0.12],
        [-0.69, 1.0, 0.12, 1.56],
        [0.69, 1.0, 0.12, 1.56],
      ]) {
        const bar = new THREE.Mesh(rbox(w, h, 0.16, 0.03), frameMat);
        bar.position.set(x, y, 0);
        frame.add(bar);
      }
      // Lights up as freshly tinted glass (grey while the station is asleep).
      const paneMat = new THREE.MeshToonMaterial({ color: 0x2b4a6e, gradientMap, transparent: true, opacity: 0.9 });
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.32), paneMat);
      pane.position.set(0, 1.0, 0.01);
      pane.userData.noOutline = true;
      frame.add(pane);
      const squeegee = new THREE.Group();
      const blade = new THREE.Mesh(rbox(1.1, 0.12, 0.12, 0.03), toon(BRAND.tangerine));
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 12), toon(0x121118));
      handle.position.set(0, 0.3, 0.15);
      handle.rotation.x = 0.5;
      squeegee.add(blade, handle);
      squeegee.position.set(0, 1.5, 0.16);
      prop.add(outline(frame, 0.035), outline(squeegee, 0.035));
      makeStation(2, prop, (t) => {
        squeegee.position.y = 0.45 + ((Math.sin(t * 1.8) + 1) / 2) * 1.1;
      });
    }

    // 4 — warranty shield with check
    {
      const prop = new THREE.Group();
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.95);
      shape.bezierCurveTo(0.35, 0.82, 0.62, 0.8, 0.72, 0.78);
      shape.bezierCurveTo(0.74, 0.2, 0.5, -0.35, 0, -0.62);
      shape.bezierCurveTo(-0.5, -0.35, -0.74, 0.2, -0.72, 0.78);
      shape.bezierCurveTo(-0.62, 0.8, -0.35, 0.82, 0, 0.95);
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 });
      geo.center();
      const shield = new THREE.Group();
      shield.add(new THREE.Mesh(geo, toon(BRAND.pink)));
      const checkMat = toon(BRAND.lime);
      const s1 = new THREE.Mesh(rbox(0.3, 0.13, 0.1, 0.03), checkMat);
      s1.position.set(-0.17, -0.05, 0.2);
      s1.rotation.z = -Math.PI / 4;
      const s2 = new THREE.Mesh(rbox(0.6, 0.13, 0.1, 0.03), checkMat);
      s2.position.set(0.12, 0.08, 0.2);
      s2.rotation.z = Math.PI / 4.2;
      shield.add(s1, s2);
      shield.position.y = 1.1;
      prop.add(outline(shield, 0.04));
      makeStation(3, prop, (t) => {
        shield.rotation.y = Math.sin(t * 1.2) * 0.5;
        shield.position.y = 1.1 + Math.sin(t * 2) * 0.06;
      });
    }

    // ------------------------------------------------------------ activation burst (sparkles)
    const sparkMat = new THREE.MeshBasicMaterial({ color: BRAND.lime, transparent: true });
    const sparkGeo = new THREE.OctahedronGeometry(0.09, 0);
    const burst = (st: Station, color: number) => {
      if (stage.reduceMotion) return;
      for (let k = 0; k < 8; k++) {
        const mat = sparkMat.clone();
        mat.color.setHex(color);
        const spark = new THREE.Mesh(sparkGeo, mat);
        spark.position.set(st.group.position.x, 1.3, st.group.position.z);
        root.add(spark);
        const a = (k / 8) * Math.PI * 2;
        gsap.to(spark.position, { x: `+=${Math.cos(a) * 1.4}`, y: `+=${Math.sin(a) * 1.1 + 0.4}`, duration: 0.7, ease: 'power2.out' });
        gsap.to(spark.rotation, { x: 4, y: 4, duration: 0.7 });
        gsap.to(mat, {
          opacity: 0,
          duration: 0.7,
          ease: 'power1.in',
          onComplete: () => {
            root.remove(spark);
            mat.dispose();
          },
        });
      }
    };

    const setActive = (st: Station, index: number, active: boolean) => {
      if (st.active === active) return;
      st.active = active;
      st.tintMats.forEach((m, k) => {
        const to = active ? st.colors[k] : INACTIVE;
        gsap.to(m.color, { r: to.r, g: to.g, b: to.b, duration: stage.reduceMotion ? 0 : 0.45, overwrite: true });
      });
      gsap.to(st.prop.scale, {
        x: active ? 1 : 0.82,
        y: active ? 1 : 0.82,
        z: active ? 1 : 0.82,
        duration: stage.reduceMotion ? 0 : 0.6,
        ease: active ? 'back.out(3)' : 'power2.out',
        overwrite: true,
      });
      if (active) {
        if (!stage.reduceMotion) gsap.fromTo(st.group.position, { y: 0 }, { y: 0.25, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' });
        burst(st, STATION_COLORS[index]);
      }
    };

    // ------------------------------------------------------------ frame loop
    let shown = progress.current ?? 0;
    const fovTan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const camPos = new THREE.Vector3(0, 4, 13);
    const look = new THREE.Vector3();
    camera.position.copy(camPos);

    stage.onFrame((time, delta) => {
      const target = stage.reduceMotion ? 1 : (progress.current ?? 0);
      shown += (target - shown) * Math.min(1, delta * 7);
      const rollX = THREE.MathUtils.lerp(TRACK_START, TRACK_END, shown);

      rollPivot.position.x = rollX;
      rollSpin.rotation.z = -(rollX - TRACK_START) / ROLL_R;
      const unrolled = Math.max(0.0001, (rollX - TRACK_START) / stripLen);
      strip.scale.x = unrolled;
      stripEdge.scale.x = unrolled;

      stations.forEach((st, i) => {
        setActive(st, i, rollX >= STATION_X[i] - STATION_REACH);
        if (st.active && !stage.reduceMotion) st.idle(time);
      });

      // Framing: wide canvases show the whole track, narrow ones follow the roll.
      const wide = camera.aspect >= 1.45;
      if (wide) {
        const dist = Math.max(10, 7.3 / (fovTan * camera.aspect));
        camPos.set(pointer.x * 0.8, dist * 0.34 + 0.6, dist);
        look.set(0, 0.75, 0);
      } else {
        const followX = THREE.MathUtils.clamp(rollX, STATION_X[0], STATION_X[3]);
        camPos.set(followX * 0.92 + pointer.x * 0.4, 3.6, 8.2);
        look.set(followX * 0.92, 0.8, 0.2);
      }
      camera.position.lerp(camPos, Math.min(1, delta * 5));
      camera.lookAt(look);
    });

    return () => {
      stations.forEach((st) => {
        gsap.killTweensOf([st.prop.scale, st.group.position, ...st.tintMats.map((m) => m.color)]);
      });
      gradientMap.dispose();
      stage.dispose();
    };
  }, [progress]);

  return <div ref={hostRef} className="absolute inset-0" />;
}
