"use client";

import { useEffect, useRef } from "react";
import styles from "../styles/emberBackground.module.css";

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  life: number; // seconds
  phase: number;
  color: number;
}

const COLORS = ["232, 73, 42", "255, 136, 71", "245, 208, 51"];
const PUSH_RADIUS = 140;
const MAX_SPARKS = 120;

/** A soft dot, drawn once and reused: much cheaper than canvas shadows. */
function makeGlow(rgb: string, size: number, strength: number) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext("2d");
  if (ctx) {
    const r = size / 2;
    const gradient = ctx.createRadialGradient(r, r, 0, r, r, r);
    gradient.addColorStop(0, `rgba(${rgb}, ${strength})`);
    gradient.addColorStop(0.25, `rgba(${rgb}, ${strength * 0.5})`);
    gradient.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return sprite;
}

/**
 * Embers rising behind every page. They drift away from the pointer, and a
 * click throws sparks. Visitors who prefer reduced motion get a still photo.
 */
export default function EmberBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const sprites = COLORS.map((c) => makeGlow(c, 64, 1));
    const halo = makeGlow(COLORS[0], 512, 0.16);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, active: false };

    let width = 0;
    let height = 0;
    let embers: Ember[] = [];
    let sparks: Ember[] = [];
    let frame = 0;
    let last = 0;

    const newEmber = (anywhere: boolean): Ember => {
      const life = 7 + Math.random() * 8;
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 10,
        vx: 0,
        vy: -(30 + Math.random() * 60),
        size: 5 + Math.random() * 11,
        age: anywhere ? Math.random() * life : 0,
        life,
        phase: Math.random() * Math.PI * 2,
        color: Math.floor(Math.random() * COLORS.length),
      };
    };

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      // Fewer embers on small screens
      const count = Math.round(Math.min(90, Math.max(30, (width * height) / 15000)));
      embers = embers.slice(0, count);
      while (embers.length < count) embers.push(newEmber(true));
    };

    const drawEmber = (e: Ember, time: number) => {
      const progress = e.age / e.life;
      const flicker = 0.75 + 0.25 * Math.sin(time * 5 + e.phase);
      ctx.globalAlpha = Math.max(0, Math.sin(Math.PI * progress)) * flicker;
      ctx.drawImage(sprites[e.color], e.x - e.size / 2, e.y - e.size / 2, e.size, e.size);
    };

    const tick = (now: number) => {
      // Capped, so a slow frame doesn't make everything jump
      const dt = Math.min((now - last) / 1000, 0.05);
      const time = now / 1000;
      last = now;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      if (pointer.active) {
        ctx.globalAlpha = 1;
        ctx.drawImage(halo, pointer.x - 256, pointer.y - 256);
      }

      embers.forEach((e, i) => {
        if (pointer.active) {
          const dx = e.x - pointer.x;
          const dy = e.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 0 && distance < PUSH_RADIUS) {
            const push = (1 - distance / PUSH_RADIUS) * 700 * dt;
            e.vx += (dx / distance) * push;
            e.y += (dy / distance) * push * 0.3;
          }
        }
        e.vx *= Math.exp(-1.5 * dt);
        e.x += (e.vx + Math.sin(time + e.phase) * 14) * dt;
        e.y += e.vy * dt;
        e.age += dt;
        if (e.age >= e.life || e.y < -20) embers[i] = newEmber(false);
        else drawEmber(e, time);
      });

      sparks = sparks.filter((s) => s.age < s.life);
      for (const s of sparks) {
        s.vy += 260 * dt; // gravity
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.age += dt;
        ctx.globalAlpha = Math.max(0, 1 - s.age / s.life);
        ctx.drawImage(sprites[s.color], s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
      }

      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const updateRunning = () => {
      stop();
      if (reducedMotion.matches) ctx.clearRect(0, 0, width, height);
      else if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      // On touch screens the glow would stay where the finger last was
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onDown = (e: PointerEvent) => {
      if (!frame) return;
      for (let i = 0; i < 18 && sparks.length < MAX_SPARKS; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 60 + Math.random() * 220;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 80,
          size: 6 + Math.random() * 8,
          age: 0,
          life: 0.5 + Math.random() * 0.6,
          phase: 0,
          color: Math.floor(Math.random() * COLORS.length),
        });
      }
    };

    resize();
    updateRunning();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", updateRunning);
    reducedMotion.addEventListener("change", updateRunning);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", updateRunning);
      reducedMotion.removeEventListener("change", updateRunning);
    };
  }, []);

  return (
    <div className={styles.background} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
