import { useEffect, useRef } from "react";
import { cn } from "../utils/cn";

type Props = {
  /** Редкие крупные хлопья переднего плана вместо плотного дальнего снега */
  front?: boolean;
  className?: string;
};

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  alpha: number;
};

export default function Snow({ front = false, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const density = front ? 0.14 : 1;
    const minR = front ? 2 : 0.7;
    const maxR = front ? 4.2 : 2.4;
    const speed = front ? 1.5 : 1;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let last = 0;
    let running = false;
    let visible = true;

    const spawn = (anywhere: boolean): Flake => {
      const r = minR + Math.random() ** 2 * (maxR - minR);
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -r * 2,
        r,
        vy: (12 + r * 13) * speed * (0.75 + Math.random() * 0.5),
        sway: 6 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        alpha: front ? 0.35 + Math.random() * 0.3 : 0.35 + Math.random() * 0.6,
      };
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#fff";
      for (const flake of flakes) {
        flake.y += flake.vy * dt;
        flake.phase += dt * 0.7;
        if (flake.y - flake.r > height) Object.assign(flake, spawn(false));
        ctx.globalAlpha = flake.alpha;
        ctx.beginPath();
        ctx.arc(flake.x + Math.sin(flake.phase) * flake.sway, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (time: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      draw(dt);
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || reduce) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const sync = () => (visible && !document.hidden ? start() : stop());

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (Math.abs(rect.width - width) < 1 && Math.abs(rect.height - height) < 1) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(240, ((width * height) / 8500) * density));
      flakes = Array.from({ length: count }, () => spawn(true));
      draw(0);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    viewObserver.observe(canvas);
    document.addEventListener("visibilitychange", sync);

    resize();
    sync();

    return () => {
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [front]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    />
  );
}
