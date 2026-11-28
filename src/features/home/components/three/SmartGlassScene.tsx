'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gsap } from '@/lib/gsap';
import { BRAND, canvasTexture, createStage, radialGlowTexture } from './stage';

interface SmartGlassSceneProps {
  /** true = power on (glass clear), false = power off (glass frosted / private). */
  powered: boolean;
}

interface SceneApi {
  setPowered: (powered: boolean) => void;
}

const PANE_W = 3.4;
const PANE_H = 2.3;
const FROST_OPACITY = 0.97;

/**
 * A meeting room seen through a smart-film glass partition. Toggling `powered` animates the glass
 * between optically clear and frosted (a grained diffusing layer), sweeps a
 * "liquid-crystal alignment" bar across the pane and sends a current pulse from the switch.
 */
export default function SmartGlassScene({ powered }: SmartGlassSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<SceneApi | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const stage = createStage(host, { designAspect: 1.25 });
    if (!stage) return;
    const { scene, camera, pointer } = stage;

    const root = new THREE.Group();
    scene.add(root);

    // ------------------------------------------------------------ the room behind the glass
    const room = new THREE.Group();
    room.position.z = -1.6;
    root.add(room);

    const wallTex = canvasTexture(512, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, '#1d1b2b');
      g.addColorStop(1, '#0e0d15');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      for (let x = 0; x < s; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();
      }
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9, envMapIntensity: 0.25 }));
    wall.position.set(0, 0.6, -0.6);
    room.add(wall);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 4),
      new THREE.MeshStandardMaterial({ color: 0x24202e, roughness: 0.7, envMapIntensity: 0.3 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -1.15, 1.2);
    room.add(floor);

    // "Confidential" presentation on the wall — readable when clear, unreadable when frosted.
    const screenTex = canvasTexture(
      512,
      (ctx) => {
        ctx.fillStyle = '#0d1117';
        ctx.fillRect(0, 0, 512, 288);
        ctx.fillStyle = '#d9f941';
        ctx.font = 'bold 30px sans-serif';
        ctx.fillText('Q4 STRATEGY', 32, 54);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.font = '18px sans-serif';
        ctx.fillText('CONFIDENTIAL', 34, 84);
        const bars = [
          ['#f27438', 90],
          ['#f45b9a', 140],
          ['#a78bfa', 110],
          ['#6ee7b7', 175],
          ['#d9f941', 200],
        ] as const;
        bars.forEach(([color, h], i) => {
          ctx.fillStyle = color;
          ctx.fillRect(48 + i * 88, 262 - h, 56, h);
        });
      },
      288
    );
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 1.24),
      new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false })
    );
    screen.position.set(-0.35, 0.75, -0.55);
    room.add(screen);

    const wood = new THREE.MeshStandardMaterial({ color: 0x9a6a43, roughness: 0.55 });
    const table = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.08, 1, 3, 0.03), wood);
    table.position.set(0, -0.45, 0.35);
    room.add(table);
    const legGeo = new THREE.BoxGeometry(0.07, 0.68, 0.07);
    for (const [x, z] of [
      [-1.05, -0.05],
      [1.05, -0.05],
      [-1.05, 0.75],
      [1.05, 0.75],
    ]) {
      const leg = new THREE.Mesh(legGeo, wood);
      leg.position.set(x, -0.83, z);
      room.add(leg);
    }

    const chairColors = [BRAND.tangerine, BRAND.pink, BRAND.violet];
    chairColors.forEach((color, i) => {
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
      const chair = new THREE.Group();
      const seat = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.1, 0.5, 2, 0.04), mat);
      const back = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.55, 0.08, 2, 0.04), mat);
      back.position.set(0, 0.3, -0.22);
      chair.add(seat, back);
      chair.position.set(-0.8 + i * 0.8, -0.72, -0.2);
      room.add(chair);
    });

    const laptop = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.32, 0.02),
      new THREE.MeshBasicMaterial({ color: BRAND.mint, toneMapped: false })
    );
    laptop.position.set(0.55, -0.24, 0.35);
    laptop.rotation.x = -0.2;
    room.add(laptop);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.15, 0.4, 20),
      new THREE.MeshStandardMaterial({ color: 0xf6f5f0, roughness: 0.5 })
    );
    pot.position.set(1.85, -0.95, 0.3);
    const leaves = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.45, 1),
      new THREE.MeshStandardMaterial({ color: 0x2f8f5b, roughness: 0.8, flatShading: true })
    );
    leaves.position.set(1.85, -0.38, 0.3);
    room.add(pot, leaves);

    const glowTex = radialGlowTexture();
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe7a8, toneMapped: false })
    );
    lamp.position.set(0, 1.55, 0.35);
    const lampHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 1.6),
      new THREE.MeshBasicMaterial({
        map: glowTex,
        color: 0xffd27a,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    lamp.add(lampHalo);
    room.add(lamp);
    const roomLight = new THREE.PointLight(0xffd9a0, 6, 6, 1.6);
    roomLight.position.set(0, 1.3, 0.4);
    room.add(roomLight);

    // ------------------------------------------------------------ the smart-glass partition
    const partition = new THREE.Group();
    root.add(partition);
    const frameMat = new THREE.MeshStandardMaterial({ color: BRAND.frame, metalness: 0.75, roughness: 0.28 });
    const t = 0.12;
    for (const [x, y, w, h] of [
      [0, PANE_H / 2 + t / 2, PANE_W + t * 2, t],
      [0, -PANE_H / 2 - t / 2, PANE_W + t * 2, t],
      [-PANE_W / 2 - t / 2, 0, t, PANE_H],
      [PANE_W / 2 + t / 2, 0, t, PANE_H],
    ]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), frameMat);
      bar.position.set(x, y, 0);
      partition.add(bar);
    }

    // Clear glass: a thin glossy, almost invisible pane (catches reflections only).
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xeaf6ff,
      transparent: true,
      opacity: 0.1,
      roughness: 0.04,
      metalness: 0,
      clearcoat: 1,
      envMapIntensity: 1.4,
      depthWrite: false,
    });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(PANE_W, PANE_H), glassMat);
    partition.add(glass);

    // Frosted state: a milky, finely grained diffusing layer faded in / out (works on every GPU,
    // unlike transmission blur, and costs no extra render pass on phones).
    const frostTex = canvasTexture(256, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#e4e9f2');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      const img = ctx.getImageData(0, 0, s, s);
      for (let i = 0; i < img.data.length; i += 4) {
        const n = (Math.random() - 0.5) * 22;
        img.data[i] += n;
        img.data[i + 1] += n;
        img.data[i + 2] += n;
      }
      ctx.putImageData(img, 0, 0);
    });
    const frostMat = new THREE.MeshStandardMaterial({
      map: frostTex,
      roughness: 0.95,
      transparent: true,
      opacity: FROST_OPACITY,
      depthWrite: false,
      envMapIntensity: 0.6,
    });
    const frost = new THREE.Mesh(new THREE.PlaneGeometry(PANE_W, PANE_H), frostMat);
    frost.position.z = 0.01;
    partition.add(frost);

    // Alignment sweep across the pane on every switch.
    const sweepMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: BRAND.lime,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sweep = new THREE.Mesh(new THREE.PlaneGeometry(0.9, PANE_H * 1.5), sweepMat);
    sweep.position.set(-PANE_W / 2, 0, 0.06);
    sweep.scale.x = 0.6;
    partition.add(sweep);

    // Wall switch with LED + a current pulse running along the bottom rail.
    const switchBox = new THREE.Mesh(
      new RoundedBoxGeometry(0.34, 0.5, 0.1, 2, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xf6f5f0, roughness: 0.4 })
    );
    switchBox.position.set(PANE_W / 2 + 0.55, -0.15, 0.05);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x555555, toneMapped: false });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), ledMat);
    led.position.set(0, 0.14, 0.06);
    const rocker = new THREE.Mesh(
      new RoundedBoxGeometry(0.18, 0.2, 0.06, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: BRAND.ink, roughness: 0.5 })
    );
    rocker.position.set(0, -0.06, 0.06);
    switchBox.add(led, rocker);
    partition.add(switchBox);

    const pulse = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.5),
      new THREE.MeshBasicMaterial({
        map: glowTex,
        color: BRAND.lime,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    pulse.position.set(switchBox.position.x, -PANE_H / 2 - t / 2, 0.12);
    partition.add(pulse);

    camera.position.set(0, 0.25, 8.6);
    const look = new THREE.Vector3(0, -0.05, -0.6);

    // ------------------------------------------------------------ state changes
    const lime = new THREE.Color(BRAND.lime);
    const off = new THREE.Color(0xff4d4d);
    let initialized = false;
    let current: gsap.core.Timeline | null = null;

    const setPowered = (on: boolean) => {
      const frostTarget = on ? 0 : FROST_OPACITY;
      ledMat.color.copy(on ? lime : off);
      if (!initialized || stage.reduceMotion) {
        initialized = true;
        frostMat.opacity = frostTarget;
        rocker.rotation.x = on ? -0.35 : 0.35;
        return;
      }
      current?.kill();
      const pulseMat = pulse.material as THREE.MeshBasicMaterial;
      current = gsap
        .timeline()
        .to(rocker.rotation, { x: on ? -0.35 : 0.35, duration: 0.2, ease: 'back.out(3)' }, 0)
        .fromTo(pulse.position, { x: switchBox.position.x }, { x: -PANE_W / 2, duration: 0.45, ease: 'power2.in' }, 0)
        .fromTo(pulseMat, { opacity: 1 }, { opacity: 0, duration: 0.2 }, 0.4)
        .fromTo(sweep.position, { x: -PANE_W / 2 }, { x: PANE_W / 2, duration: 0.7, ease: 'power2.inOut' }, 0.35)
        .fromTo(sweepMat, { opacity: 0 }, { opacity: 0.9, duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 0.3 }, 0.35)
        .to(frostMat, { opacity: frostTarget, duration: 0.7, ease: 'power2.inOut' }, 0.4)
        .fromTo(partition.position, { z: 0 }, { z: 0.05, duration: 0.12, yoyo: true, repeat: 1 }, 0.4);
    };
    apiRef.current = { setPowered };

    // ------------------------------------------------------------ frame loop
    stage.onFrame((time) => {
      if (!stage.reduceMotion) {
        leaves.rotation.y = Math.sin(time * 0.6) * 0.15;
        lampHalo.material.opacity = 0.5 + Math.sin(time * 1.8) * 0.06;
      }
      lampHalo.lookAt(camera.position);
      camera.position.x = pointer.x * 1.4 + Math.sin(time * 0.25) * (stage.reduceMotion ? 0 : 0.35);
      camera.position.y = 0.25 + pointer.y * 0.5;
      camera.lookAt(look);
    });

    return () => {
      current?.kill();
      apiRef.current = null;
      stage.dispose();
    };
  }, []);

  useEffect(() => {
    apiRef.current?.setPowered(powered);
  }, [powered]);

  return <div ref={hostRef} className="absolute inset-0" />;
}
