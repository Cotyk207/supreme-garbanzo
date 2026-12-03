import { useEffect, useState } from "react";
import { SONG_TITLE } from "../lib/audio";
import { type CardParams, NEW_YEAR_MS } from "../lib/card";
import { useSound } from "../lib/sound";
import { cn } from "../utils/cn";
import Countdown from "./Countdown";
import Fireworks from "./Fireworks";
import Garland from "./Garland";
import MusicButton from "./MusicButton";
import Postcard from "./Postcard";
import Snow from "./Snow";

const FIRS = [
  { left: "3%", bottom: "38%", width: 58 },
  { left: "10%", bottom: "42%", width: 40 },
  { left: "17%", bottom: "37%", width: 30 },
  { left: "74%", bottom: "50%", width: 34 },
  { left: "83%", bottom: "48%", width: 62 },
  { left: "92%", bottom: "44%", width: 44 },
];

/** Сугробы внизу экрана: передний холм — это уже фон следующего раздела */
function Hills() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -bottom-px z-[1] h-40 sm:h-52 lg:h-60"
    >
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 240" preserveAspectRatio="none">
        <path
          d="M0 96C180 40 360 36 560 84s420 66 620 12 200-46 260-36v180H0z"
          fill="#0c5aa2"
        />
      </svg>
      {FIRS.map((fir) => (
        <svg
          key={fir.left}
          viewBox="0 0 60 96"
          className="absolute"
          style={{ left: fir.left, bottom: fir.bottom, width: fir.width }}
        >
          <path
            d="M30 0l14 26h-7l13 26h-9l15 30H34v14h-8V82H4l15-30h-9l13-26h-7z"
            fill="#05305f"
          />
        </svg>
      ))}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 240" preserveAspectRatio="none">
        <path d="M0 150c220-50 420 20 720-10s460-50 720-2v102H0z" fill="#c3d4ea" />
        <path d="M0 196c260-46 520 18 820-10s440-26 620 10v44H0z" fill="#f0e9db" />
      </svg>
    </div>
  );
}

export default function Hero({ params }: { params: CardParams }) {
  const [flipped, setFlipped] = useState(false);
  const [touched, setTouched] = useState(false);
  const [arrived, setArrived] = useState(() => Date.now() >= NEW_YEAR_MS);
  const { launch, playing } = useSound();

  // В полночь — салют. А после полуночи он приветствует каждого, кто открыл открытку
  useEffect(() => {
    if (!arrived) return;
    const id = window.setTimeout(launch, 900);
    return () => window.clearTimeout(id);
  }, [arrived, launch]);

  const flip = () => {
    setFlipped((value) => !value);
    setTouched(true);
  };

  const celebrate = () => {
    // На телефоне кнопка ниже открытки: поднимаемся к небу, чтобы увидеть залп
    if (window.scrollY > 60) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    }
    launch();
  };

  const wish = arrived ? "с праздником!" : "с наступающим!";
  const longName = params.to.length > 9;

  return (
    <section
      id="card"
      className="relative isolate overflow-hidden text-paper"
      style={{
        background:
          "linear-gradient(180deg, #021831 0%, #042348 28%, #064a8b 78%, #0c5aa2 100%)",
      }}
    >
      <Snow className="z-0" />
      <Hills />
      <Garland />

      <div className="relative z-10 mx-auto grid max-w-6xl gap-x-16 gap-y-9 px-5 pt-24 pb-48 sm:px-8 sm:pb-60 lg:min-h-svh lg:grid-cols-[minmax(0,1fr)_auto] lg:grid-rows-[auto_auto] lg:content-center lg:gap-y-10 lg:pt-28 lg:pb-64">
        <div className="text-center lg:col-start-1 lg:row-start-1 lg:self-end lg:text-left">
          <h1
            className={cn(
              "rise font-script leading-[1.05] [text-shadow:0_2px_14px_rgba(2,24,49,0.55)]",
              longName
                ? "text-[clamp(2rem,9.5vw,3.25rem)] lg:text-[clamp(2.5rem,4vw,3.75rem)]"
                : "text-[clamp(2.25rem,11vw,3.75rem)] lg:text-[clamp(3rem,4.8vw,4.5rem)]",
            )}
          >
            {params.to && <span className="block break-words">{params.to},</span>}
            <span className="whitespace-nowrap">
              {params.to ? wish : wish.charAt(0).toUpperCase() + wish.slice(1)}
            </span>
          </h1>
          <p
            className="rise mx-auto mt-5 max-w-md text-lg leading-relaxed text-pretty text-paper/85 [text-shadow:0_1px_8px_rgba(2,24,49,0.6)] lg:mx-0"
            style={{ animationDelay: "0.12s" }}
          >
            Это открытка, и&nbsp;её можно перевернуть: на&nbsp;обороте — пожелание.
            А&nbsp;ниже ждёт календарь на&nbsp;весь 2027-й.
          </p>
        </div>

        <div className="flex justify-center lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <Postcard params={params} flipped={flipped} hint={!touched} onFlip={flip} />
        </div>

        <div
          className="rise text-center lg:col-start-1 lg:row-start-2 lg:self-start lg:text-left"
          style={{ animationDelay: "0.24s" }}
        >
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4 lg:justify-start">
            <button
              type="button"
              onClick={flip}
              aria-pressed={flipped}
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-berry px-6 py-3 font-medium text-white shadow-[0_10px_24px_-10px_rgba(1,10,24,0.8)] transition duration-200 hover:bg-berry-deep active:scale-[0.97]"
            >
              <svg
                viewBox="0 0 24 24"
                className={cn("h-5 w-5 transition-transform duration-500", flipped && "rotate-180")}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
                <path d="M21 3v5h-5" />
                <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
                <path d="M3 21v-5h5" />
              </svg>
              {flipped ? "Показать картинку" : "Перевернуть открытку"}
            </button>
            <a
              href="#share"
              className="rounded-sm py-2 font-medium text-paper underline decoration-paper/40 decoration-1 underline-offset-[6px] transition-colors hover:decoration-lamp"
            >
              Отправить такую же
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <MusicButton />
            <button
              type="button"
              onClick={celebrate}
              className="inline-flex min-h-12 items-center gap-2 rounded-full px-4 py-2.5 font-medium text-paper ring-1 ring-paper/45 ring-inset transition duration-200 hover:bg-paper/10 active:scale-[0.97]"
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
                <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
                <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
              </svg>
              Запустить салют
            </button>
          </div>

          {playing && <p className="mt-3 text-sm text-paper/80">♪ Играет {SONG_TITLE}</p>}

          <Countdown className="mt-10" onArrive={() => setArrived(true)} />
        </div>
      </div>

      <Fireworks />
      <Snow front className="z-20" />
    </section>
  );
}
