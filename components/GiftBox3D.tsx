"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type Props = {
  opened: boolean;
  onTap?: () => void;
  /** Fires once the lid has fully opened (and again on each re-open). */
  onOpened?: () => void;
  className?: string;
};

const OPEN_SECONDS = 1.5;
const GRAV = -1.3;
const PALETTE = [0xf6cf62, 0xffe088, 0xd5bbff, 0xa855f7, 0xffffff].map((c) => new THREE.Color(c));

export default function GiftBox3D({ opened, onTap, onOpened, className }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const openedRef = useRef(opened);
  const cbRef = useRef({ onTap, onOpened });
  const [failed, setFailed] = useState(false);

  cbRef.current = { onTap, onOpened };
  openedRef.current = opened;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !coarse, powerPreference: "default" });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:manipulation;";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 1.2, 5.2);
    camera.lookAt(0, 0.2, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 1.3));
    const main = new THREE.DirectionalLight(0xfffae6, 2.6);
    main.position.set(4, 7, 5);
    scene.add(main);
    const purple = new THREE.PointLight(0xa855f7, 60, 0);
    purple.position.set(-4.5, 3, -3.5);
    scene.add(purple);
    const gold = new THREE.PointLight(0xf59e0b, 25, 0);
    gold.position.set(0, -1.2, 2.5);
    scene.add(gold);

    const boxMat = new THREE.MeshPhongMaterial({ color: 0x18122b, emissive: 0x090514, specular: 0x9333ea, shininess: 90 });
    const goldMat = new THREE.MeshPhongMaterial({ color: 0xf6cf62, emissive: 0x4a3204, specular: 0xffffff, shininess: 120 });
    const geos: THREE.BufferGeometry[] = [];
    const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => { geos.push(g); return new THREE.Mesh(g, m); };

    const giftGroup = new THREE.Group();
    scene.add(giftGroup);
    const base = mesh(new THREE.BoxGeometry(1.68, 1.45, 1.68), boxMat); base.position.y = -0.15; giftGroup.add(base);
    const ribV = mesh(new THREE.BoxGeometry(0.3, 1.47, 1.7), goldMat); ribV.position.y = -0.15; giftGroup.add(ribV);
    const ribH = mesh(new THREE.BoxGeometry(1.7, 1.47, 0.3), goldMat); ribH.position.y = -0.15; giftGroup.add(ribH);

    const lid = new THREE.Group();
    lid.position.set(0, 0.65, 0);
    giftGroup.add(lid);
    lid.add(mesh(new THREE.BoxGeometry(1.82, 0.32, 1.82), boxMat));
    const trim = mesh(new THREE.BoxGeometry(1.84, 0.05, 1.84), goldMat); trim.position.y = -0.14; lid.add(trim);
    lid.add(mesh(new THREE.BoxGeometry(0.3, 0.33, 1.84), goldMat));
    lid.add(mesh(new THREE.BoxGeometry(1.84, 0.33, 0.3), goldMat));
    const bow = new THREE.Group(); bow.position.y = 0.22; lid.add(bow);
    const loopGeo = new THREE.TorusGeometry(0.24, 0.065, 10, coarse ? 16 : 28);
    geos.push(loopGeo);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const loop = new THREE.Mesh(loopGeo, goldMat);
      loop.rotation.set(Math.PI / 3.2, a, 0);
      loop.position.set(Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15);
      bow.add(loop);
    }
    bow.add(mesh(new THREE.SphereGeometry(0.15, 14, 14), goldMat));

    // Light beam released from the open box
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffe088, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = mesh(new THREE.CircleGeometry(0.8, 24), glowMat);
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.58; giftGroup.add(glow);

    // Soft contact shadow under the box
    const sc = document.createElement("canvas"); sc.width = sc.height = 128;
    const sx = sc.getContext("2d");
    if (sx) { const gr = sx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128); }
    const shTex = new THREE.CanvasTexture(sc);
    const shMat = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false });
    const shadow = mesh(new THREE.PlaneGeometry(3.4, 3.4), shMat);
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.0; scene.add(shadow);

    // Ambient dust
    const dustN = coarse ? 45 : 110;
    const dustPos = new Float32Array(dustN * 3);
    for (let i = 0; i < dustN; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 7;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 5;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4.5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    geos.push(dustGeo);
    const dustMat = new THREE.PointsMaterial({ color: 0xfed7aa, size: 0.06, transparent: true, opacity: 0.8 });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // FX pool: sparks from the box + firework bursts, one Points object.
    const SPARKS = coarse ? 60 : 120;
    const BURSTS = coarse ? 4 : 6;
    const PER = coarse ? 45 : 75;
    const N = SPARKS + BURSTS * PER;
    const fxPos = new Float32Array(N * 3);
    const fxCol = new Float32Array(N * 3);
    const origin = new Float32Array(N * 3);
    const vel = new Float32Array(N * 3);
    const start = new Float32Array(N).fill(-1);
    const life = new Float32Array(N);
    const base3 = new Float32Array(N * 3);
    const fxGeo = new THREE.BufferGeometry();
    fxGeo.setAttribute("position", new THREE.BufferAttribute(fxPos, 3));
    fxGeo.setAttribute("color", new THREE.BufferAttribute(fxCol, 3));
    geos.push(fxGeo);
    const fxMat = new THREE.PointsMaterial({ size: coarse ? 0.09 : 0.075, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const fx = new THREE.Points(fxGeo, fxMat);
    fx.frustumCulled = false;
    scene.add(fx);

    const launchFx = (now: number) => {
      for (let i = 0; i < SPARKS; i++) {
        const a = Math.random() * Math.PI * 2, s = 0.6 + Math.random() * 1.1;
        origin.set([(Math.random() - 0.5) * 0.8, 0.6, (Math.random() - 0.5) * 0.8], i * 3);
        vel.set([Math.cos(a) * s * 0.5, 1.6 + Math.random() * 1.6, Math.sin(a) * s * 0.5], i * 3);
        start[i] = now + 0.45 + Math.random() * 0.3;
        life[i] = 1.4 + Math.random() * 0.6;
        const c = PALETTE[Math.floor(Math.random() * 2)];
        base3.set([c.r, c.g, c.b], i * 3);
      }
      for (let b = 0; b < BURSTS; b++) {
        const cx = (Math.random() - 0.5) * 5, cy = 1 + Math.random() * 1.6, cz = -2 - Math.random() * 1.5;
        const t0 = now + 0.9 + b * 0.4;
        const c = PALETTE[2 + (b % 3)];
        for (let k = 0; k < PER; k++) {
          const i = SPARKS + b * PER + k;
          const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u), s = 1.1 + Math.random() * 1.2;
          origin.set([cx, cy, cz], i * 3);
          vel.set([r * Math.cos(a) * s, u * s, r * Math.sin(a) * s], i * 3);
          start[i] = t0;
          life[i] = 1.3 + Math.random() * 0.5;
          const col = k % 3 === 0 ? PALETTE[0] : c;
          base3.set([col.r, col.g, col.b], i * 3);
        }
      }
    };

    // Sizing
    let baseZ = 5.2;
    const resize = () => {
      const w = host.clientWidth || 1, h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      baseZ = w / h < 0.8 ? 6.6 : 5.2; // pull back on tall/narrow screens
      camera.position.z = baseZ;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    // Interaction
    let tx = 0, ty = 0, mx = 0, my = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = host.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 1.2;
      ty = -((e.clientY - r.top) / r.height - 0.5) * 0.8;
    };
    const onTapEvt = () => cbRef.current.onTap?.();
    host.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("click", onTapEvt);

    // Loop (paused when off-screen or tab hidden)
    const clock = new THREE.Clock();
    let raf = 0, inView = true, progress = 0, wasTarget = false, notified = false;
    const duration = reduced ? 0.4 : OPEN_SECONDS;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      const target = openedRef.current;
      if (target && !wasTarget) { if (!reduced) launchFx(t); notified = false; }
      wasTarget = target;
      progress = THREE.MathUtils.clamp(progress + (target ? dt : -dt) / duration, 0, 1);
      const e = Math.sin(progress * Math.PI * 0.5);
      camera.position.z = baseZ - e * 0.45; // gentle cinematic push-in
      camera.position.y = 1.2 + e * 0.25;
      camera.lookAt(0, 0.2 + e * 0.5, 0);
      shMat.opacity = 1 - e * 0.35;
      lid.position.y = 0.65 + e * 1.8;
      lid.rotation.set(e * 0.6, 0, e * -0.4);
      gold.intensity = 25 + e * 70;
      glowMat.opacity = e * 0.55;
      if (progress >= 1 && !notified) { notified = true; cbRef.current.onOpened?.(); }

      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      const spin = reduced ? 0 : t * 0.35;
      giftGroup.rotation.set(reduced ? 0 : Math.sin(t * 0.7) * 0.05 + my * 0.5, spin + mx, reduced ? 0 : Math.cos(t * 0.5) * 0.04);
      giftGroup.position.y = reduced ? 0 : Math.sin(t * 1.3) * 0.12;
      if (!reduced) { dust.rotation.y = -t * 0.06; dust.rotation.x = Math.sin(t * 0.04) * 0.1; }

      let alive = false;
      for (let i = 0; i < N; i++) {
        const age = t - start[i];
        const j = i * 3;
        if (start[i] < 0 || age < 0 || age > life[i]) { fxCol[j] = fxCol[j + 1] = fxCol[j + 2] = 0; continue; }
        alive = true;
        fxPos[j] = origin[j] + vel[j] * age;
        fxPos[j + 1] = origin[j + 1] + vel[j + 1] * age + 0.5 * GRAV * age * age;
        fxPos[j + 2] = origin[j + 2] + vel[j + 2] * age;
        const f = 1 - age / life[i];
        fxCol[j] = base3[j] * f; fxCol[j + 1] = base3[j + 1] * f; fxCol[j + 2] = base3[j + 2] * f;
      }
      if (alive || target) { fxGeo.attributes.position.needsUpdate = true; fxGeo.attributes.color.needsUpdate = true; }

      renderer.render(scene, camera);
    };
    const play = () => { if (!raf && inView && !document.hidden) { clock.getDelta(); raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; inView ? play() : stop(); });
    io.observe(host);
    const onVis = () => (document.hidden ? stop() : play());
    document.addEventListener("visibilitychange", onVis);
    play();

    return () => {
      stop();
      io.disconnect(); ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      host.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("click", onTapEvt);
      geos.forEach((g) => g.dispose());
      [boxMat, goldMat, glowMat, dustMat, fxMat, shMat].forEach((m) => m.dispose());
      shTex.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  // Without WebGL there is no lid animation, so report "opened" ourselves or the reveal would never show.
  useEffect(() => {
    if (!failed || !opened) return;
    const t = setTimeout(() => cbRef.current.onOpened?.(), 500);
    return () => clearTimeout(t);
  }, [failed, opened]);

  if (failed) {
    return (
      <button type="button" onClick={onTap} className={`flex items-center justify-center ${className ?? ""}`} aria-label="Open gift">
        <span className="material-symbols-outlined text-primary text-[96px]">redeem</span>
      </button>
    );
  }
  return (
    <div ref={hostRef} className={className} role="button" tabIndex={0}
      aria-label={opened ? "Golden gift box, opened" : "Golden gift box. Press Enter or Space to open."}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cbRef.current.onTap?.(); } }} />
  );
}
