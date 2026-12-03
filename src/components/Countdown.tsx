import { useEffect, useRef, useState } from "react";
import { NEW_YEAR_MS, plural } from "../lib/card";
import { cn } from "../utils/cn";

type Props = {
  className?: string;
  onArrive: () => void;
};

const DAY = 86_400_000;

/** Каждая цифра в ячейке одной ширины, чтобы числа не «прыгали» раз в секунду */
function Digits({ value }: { value: string }) {
  return (
    <span aria-hidden="true">
      {value.split("").map((char, i) => (
        <span key={i} className="inline-block w-[0.6em] text-center">
          {char}
        </span>
      ))}
    </span>
  );
}

export default function Countdown({ className, onArrive }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const arriveRef = useRef(onArrive);
  arriveRef.current = onArrive;

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const left = NEW_YEAR_MS - now;
  const arrived = left <= 0;

  useEffect(() => {
    if (arrived) arriveRef.current();
  }, [arrived]);

  if (arrived) {
    const day = Math.floor(-left / DAY) + 1;
    return (
      <div className={className}>
        <p className="font-display text-3xl leading-tight sm:text-4xl">2027-й наступил!</p>
        <p className="mt-2 text-paper/85">
          {day <= 365
            ? `Идёт ${day}-й день нового года — самое время для хороших планов.`
            : "Год уже вошёл в историю, а пожелания всё ещё в силе."}
        </p>
      </div>
    );
  }

  const seconds = Math.floor(left / 1000);
  const d = Math.floor(seconds / 86_400);
  const h = Math.floor((seconds % 86_400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  const cells: { value: string; label: string }[] = [
    { value: String(d), label: plural(d, ["день", "дня", "дней"]) },
    { value: String(h).padStart(2, "0"), label: plural(h, ["час", "часа", "часов"]) },
    { value: String(m).padStart(2, "0"), label: plural(m, ["минута", "минуты", "минут"]) },
    { value: String(s).padStart(2, "0"), label: plural(s, ["секунда", "секунды", "секунд"]) },
  ];

  return (
    <div
      role="timer"
      aria-label={`До Нового года: ${cells.map((c) => `${Number(c.value)} ${c.label}`).join(", ")}`}
      className={className}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-paper/75">
        До 2027 года осталось
      </p>
      {/* Ячейки фиксированной ширины: смена «секунда/секунды/секунд» ничего не сдвигает */}
      <div className="mt-4 inline-flex text-left">
        {cells.map((cell, i) => (
          <div
            key={i}
            className={cn(
              i === 0
                ? "pr-3.5 sm:pr-5"
                : "w-[4.9rem] border-l border-paper/20 pl-3.5 sm:w-[6.25rem] sm:pl-5",
            )}
          >
            <p className="font-display text-4xl leading-none sm:text-5xl">
              <Digits value={cell.value} />
            </p>
            <p className="mt-2 text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-paper/75">
              {cell.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
