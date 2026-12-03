import { useEffect, useState } from "react";
import { useSound } from "../lib/sound";
import { cn } from "../utils/cn";

function Icon({ playing }: { playing: boolean }) {
  if (playing) {
    return (
      <span aria-hidden="true" className="flex h-5 items-end gap-[3px]">
        {["60%", "100%", "75%"].map((height, i) => (
          <span
            key={height}
            className="eq-bar w-[3px] rounded-full bg-current"
            style={{ height, animationDelay: `${i * 0.18}s` }}
          />
        ))}
      </span>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 18V6l10-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </svg>
  );
}

/**
 * Кнопка музыки. В первом экране — с подписью, чтобы её было видно;
 * «плавающая» — маленькая, остаётся под рукой при прокрутке.
 */
export default function MusicButton({ variant = "hero" }: { variant?: "hero" | "floating" }) {
  const { supported, playing, toggle } = useSound();

  // Плавающая кнопка нужна, только когда первый экран со своей кнопкой ушёл из виду
  const [heroVisible, setHeroVisible] = useState(true);
  useEffect(() => {
    if (variant !== "floating") return;
    const hero = document.getElementById("card");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), {
      threshold: 0.1,
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [variant]);

  if (!supported) return null;

  const label = playing ? "Выключить музыку" : "Включить музыку";

  if (variant === "floating") {
    return (
      <div
        inert={heroVisible}
        className={cn(
          "fixed right-4 bottom-4 z-50 transition-opacity duration-300 sm:right-6 sm:bottom-6",
          heroVisible ? "opacity-0" : "opacity-100",
        )}
      >
        <button
          type="button"
          onClick={toggle}
          aria-pressed={playing}
          aria-label={label}
          title={label}
          className={cn(
            "grid h-13 w-13 place-items-center rounded-full shadow-[0_8px_20px_-6px_rgba(1,10,24,0.8)] transition duration-200 active:scale-95",
            playing
              ? "bg-berry text-white hover:bg-berry-deep"
              : "bg-night-800 text-paper ring-1 ring-paper/35 ring-inset hover:bg-night-700",
          )}
        >
          <Icon playing={playing} />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      className="inline-flex min-h-12 items-center gap-2 rounded-full px-4 py-2.5 font-medium text-paper ring-1 ring-paper/45 ring-inset transition duration-200 hover:bg-paper/10 active:scale-[0.97]"
    >
      <Icon playing={playing} />
      {label}
    </button>
  );
}
