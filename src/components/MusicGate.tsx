import { useEffect, useRef, useState } from "react";
import { useSound } from "../lib/sound";
import { cn } from "../utils/cn";

/**
 * Заставка при входе. Браузеры не дают включить звук без нажатия,
 * поэтому музыка начинается с первого же касания — нажать можно в любом месте.
 */
export default function MusicGate({ to }: { to: string }) {
  const { gate, play, skip } = useSound();
  const [shown, setShown] = useState(true);
  const [fading, setFading] = useState(false);
  const previous = useRef(gate);

  useEffect(() => {
    const from = previous.current;
    previous.current = gate;

    if (gate !== "open") {
      setFading(false);
      setShown(true);
      return;
    }
    // Музыка заиграла сама — заставка исчезает сразу, без анимации
    if (from === "pending") {
      setShown(false);
      return;
    }
    setFading(true);
    const id = window.setTimeout(() => setShown(false), 300);
    return () => window.clearTimeout(id);
  }, [gate]);

  // Пока заставка на экране, страница под ней не прокручивается
  useEffect(() => {
    if (!shown) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [shown]);

  if (!shown) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      aria-describedby="gate-text"
      onClick={play}
      onKeyDown={(event) => {
        if (event.key === "Escape") skip();
      }}
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-night-950/80 px-6 text-center text-paper backdrop-blur-md transition-opacity duration-300",
        fading && "pointer-events-none opacity-0",
      )}
    >
      <p
        id="gate-title"
        className="rise max-w-full break-words font-script text-[clamp(2rem,9vw,3.5rem)] leading-[1.05] [text-shadow:0_2px_14px_rgba(2,24,49,0.55)]"
      >
        {to ? `${to}, вам открытка!` : "Вам открытка!"}
      </p>
      <p
        id="gate-text"
        className="rise mx-auto mt-4 max-w-sm text-lg leading-relaxed text-pretty text-paper/85"
        style={{ animationDelay: "0.12s" }}
      >
        Нажмите в&nbsp;любом месте — откроется открытка и&nbsp;заиграет музыка.
      </p>
      <button
        type="button"
        autoFocus
        className="rise mt-8 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-berry px-6 py-3 font-medium text-white shadow-[0_10px_24px_-10px_rgba(1,10,24,0.8)] transition duration-200 hover:bg-berry-deep active:scale-[0.97]"
        style={{ animationDelay: "0.24s" }}
      >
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
        Открыть открытку
      </button>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          skip();
        }}
        className="mt-3 rounded-sm px-3 py-2 text-[0.9375rem] font-medium text-paper/75 underline decoration-paper/40 decoration-1 underline-offset-[6px] transition-colors hover:text-paper hover:decoration-lamp"
      >
        Без музыки
      </button>
    </div>
  );
}
