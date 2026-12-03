import { useEffect, useRef } from "react";
import { boom } from "../lib/audio";
import { useSound } from "../lib/sound";

const COLORS = ["#f6c453", "#ff8f5e", "#fff1d0", "#ff5d4f", "#b4ecd0"];
const GRAVITY = 520;
const SHELLS = 7;

type Rocket = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  target: number;
  color: string;
  power: number;
  ring: boolean;
  delay: number;
};

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  color: string;
  size: number;
  phase: number;
};

type Flash = { x: number; y: number; age: number; color: string };
type Box = { left: number; right: number; top: number; bottom: number };

/**
 * Салют над деревней. Холст лежит в самом низу сцены — за сугробами, открыткой и текстом:
 * ракеты взлетают из-за холмов и прячутся за открыткой, а буквы остаются поверх искр.
 */
export default function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { bursts } = useSound();
  const launchRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];
    let flashes: Flash[] = [];
    let frame = 0;
    let last = 0;
    let visible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    viewObserver.observe(canvas);

    /** Где лежит открытка: за ней залпа не видно, поэтому туда не целимся */
    const cardBox = (): Box | null => {
      const card = canvas.parentElement?.querySelector<HTMLElement>(".card-size");
      if (!card) return null;
      const frame = canvas.getBoundingClientRect();
      const rect = card.getBoundingClientRect();
      const margin = 30;
      return {
        left: rect.left - frame.left - margin,
        right: rect.right - frame.left + margin,
        top: rect.top - frame.top - margin,
        bottom: rect.bottom - frame.top + margin,
      };
    };

    const isFree = (box: Box | null, x: number, y: number) =>
      !box || x < box.left || x > box.right || y < box.top || y > box.bottom;

    const explode = (rocket: Rocket) => {
      const count = rocket.power > 1 ? 96 : 64;
      // Скорость подобрана так, чтобы разлёт был соразмерен экрану
      const speed = Math.min(560, Math.max(240, width * 0.6)) * rocket.power;
      flashes.push({ x: rocket.x, y: rocket.y, age: 0, color: rocket.color });
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.1;
        const v = speed * (rocket.ring ? 0.92 + Math.random() * 0.08 : 0.35 + Math.random() * 0.65);
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * v,
          vy: Math.sin(angle) * v,
          age: 0,
          life: 1.2 + Math.random() * 0.8,
          color: rocket.color,
          size: 1.1 + Math.random() * 1.3,
          phase: Math.random() * Math.PI * 2,
        });
      }
      boom(0.05 + Math.random() * 0.3, rocket.power);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      for (const rocket of rockets) {
        if (rocket.delay > 0) {
          rocket.delay -= dt;
          continue;
        }
        rocket.vy += GRAVITY * dt;
        rocket.x += rocket.vx * dt;
        rocket.y += rocket.vy * dt;
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = "#ffe9bd";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(rocket.x - rocket.vx * 0.06, rocket.y - rocket.vy * 0.06);
        ctx.lineTo(rocket.x, rocket.y);
        ctx.stroke();
        if (rocket.vy > -90) explode(rocket);
      }
      rockets = rockets.filter((rocket) => rocket.vy <= -90);

      const drag = Math.exp(-2.4 * dt);
      for (const spark of sparks) {
        spark.age += dt;
        spark.vx *= drag;
        spark.vy = spark.vy * drag + 110 * dt;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        const left = 1 - spark.age / spark.life;
        if (left <= 0) continue;
        const twinkle = left < 0.4 ? 0.6 + 0.4 * Math.sin(spark.phase + spark.age * 40) : 1;
        ctx.globalAlpha = left ** 1.2 * twinkle;
        ctx.strokeStyle = spark.color;
        ctx.lineWidth = spark.size * (0.4 + 0.6 * left);
        ctx.beginPath();
        ctx.moveTo(spark.x - spark.vx * 0.04, spark.y - spark.vy * 0.04);
        ctx.lineTo(spark.x, spark.y);
        ctx.stroke();
      }
      sparks = sparks.filter((spark) => spark.age < spark.life);

      for (const flash of flashes) {
        flash.age += dt;
        const left = 1 - flash.age / 0.25;
        if (left <= 0) continue;
        const radius = 90;
        const glow = ctx.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, radius);
        glow.addColorStop(0, flash.color);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = left * 0.45;
        ctx.fillStyle = glow;
        ctx.fillRect(flash.x - radius, flash.y - radius, radius * 2, radius * 2);
      }
      flashes = flashes.filter((flash) => flash.age < 0.25);

      if (!rockets.length && !sparks.length && !flashes.length) {
        cancelAnimationFrame(frame);
        frame = 0;
        ctx.clearRect(0, 0, width, height);
        canvas.style.visibility = "hidden";
      }
    };

    /** Для тех, кто отключил анимацию: неподвижный залп, который просто гаснет */
    const drawStill = (box: Box | null) => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      const radius = Math.min(width, 600) * 0.12;
      const spots = [
        [0.16, 0.11],
        [0.42, 0.15],
        [0.64, 0.11],
      ];
      spots.forEach(([fx, fy], burst) => {
        let x = width * fx;
        const y = height * fy;
        if (!isFree(box, x, y)) x = Math.max(width * 0.08, box ? box.left - 60 : x);
        ctx.strokeStyle = COLORS[burst % COLORS.length];
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.8;
        for (let i = 0; i < 44; i++) {
          const angle = (i / 44) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(angle) * radius * 0.35, y + Math.sin(angle) * radius * 0.35);
          ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
          ctx.stroke();
        }
      });
      canvas.style.visibility = "visible";
      window.setTimeout(() => {
        ctx.clearRect(0, 0, width, height);
        canvas.style.visibility = "hidden";
      }, 2600);
    };

    const launch = () => {
      const box = cardBox();
      if (reduced) {
        drawStill(box);
        return;
      }

      const startY = height * 0.92;
      for (let i = 0; i < SHELLS; i++) {
        const slot = (i * 3) % SHELLS;
        let x = width * (0.08 + (0.84 * (slot + Math.random())) / SHELLS);
        let target = height * (0.08 + Math.random() * 0.28);
        for (let attempt = 0; attempt < 16 && !isFree(box, x, target); attempt++) {
          x = width * (0.08 + 0.84 * Math.random());
          target = height * (0.08 + Math.random() * 0.28);
        }
        rockets.push({
          x,
          y: startY,
          vx: (Math.random() - 0.5) * 30,
          vy: -Math.sqrt(90 ** 2 + 2 * GRAVITY * (startY - target)),
          target,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          power: i % 3 === 2 ? 1.15 : 0.85,
          ring: i % 4 === 1,
          delay: i * 0.38 + Math.random() * 0.25,
        });
      }
      canvas.style.visibility = "visible";
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    launchRef.current = launch;

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      launchRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (bursts > 0) launchRef.current?.();
  }, [bursts]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fireworks pointer-events-none absolute inset-0 z-0 h-full w-full"
      style={{ visibility: "hidden" }}
    />
  );
}
