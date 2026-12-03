import { useState } from "react";
import { cn } from "../utils/cn";

const MONTHS: { name: string; of: string; short: string; wish: string }[] = [
  {
    name: "Январь",
    of: "января",
    short: "янв",
    wish: "Пусть год начнётся неспешно: с долгих завтраков, прогулок по снегу и чувства, что всё успеется.",
  },
  {
    name: "Февраль",
    of: "февраля",
    short: "фев",
    wish: "Пусть в морозы рядом будут люди, с которыми тепло и без батарей.",
  },
  {
    name: "Март",
    of: "марта",
    short: "мар",
    wish: "Пусть первое весеннее солнце принесёт силы на всё, что откладывалось с прошлого года.",
  },
  {
    name: "Апрель",
    of: "апреля",
    short: "апр",
    wish: "Пусть сбудется хотя бы одно «когда-нибудь»: поездка, покупка или смелое решение.",
  },
  {
    name: "Май",
    of: "мая",
    short: "май",
    wish: "Пусть будут длинные выходные, запах сирени и шашлыки, на которые собрались все.",
  },
  {
    name: "Июнь",
    of: "июня",
    short: "июн",
    wish: "Пусть вечера тянутся долго, а дела заканчиваются быстро.",
  },
  {
    name: "Июль",
    of: "июля",
    short: "июл",
    wish: "Пусть отпуск случится именно там, где хочется, и телефон в нём почти не понадобится.",
  },
  {
    name: "Август",
    of: "августа",
    short: "авг",
    wish: "Пусть в августовском звездопаде хватит звёзд на каждое желание.",
  },
  {
    name: "Сентябрь",
    of: "сентября",
    short: "сен",
    wish: "Пусть появится что-то новое: навык, знакомство или привычка, которой можно гордиться.",
  },
  {
    name: "Октябрь",
    of: "октября",
    short: "окт",
    wish: "Пусть на каждый дождливый день найдутся плед, чай и хорошая история.",
  },
  {
    name: "Ноябрь",
    of: "ноября",
    short: "ноя",
    wish: "Пусть всё, во что вложены силы, начнёт возвращаться. Желательно с процентами.",
  },
  {
    name: "Декабрь",
    of: "декабря",
    short: "дек",
    wish: "Пусть год закончится так, что захочется сказать: «Хороший был год. Давайте ещё один такой же».",
  },
];

const WEEKDAYS = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];

/** Шаги: 0 — листок 31 декабря, 1…12 — месяцы, 13 — картонная подложка */
const BACKING = MONTHS.length + 1;

const META = "text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-coal/65";

function Leaf({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className="flex min-h-[23rem] flex-col items-center px-7 pt-5 pb-6 text-center">
        <p className={cn(META, "flex w-full justify-between")}>
          <span>Декабрь</span>
          <span>2026</span>
        </p>
        <div className="flex flex-1 flex-col items-center justify-center py-3">
          <p className="font-display text-[7.5rem] leading-[0.9] text-berry">31</p>
          <p className={cn(META, "mt-3")}>четверг</p>
          <p className="mt-5 text-[1.0625rem] leading-[1.55] text-pretty">
            Последний листок старого года. Отрывайте смело — дальше только хорошее.
          </p>
        </div>
      </div>
    );
  }

  if (step >= BACKING) {
    return (
      <div className="flex min-h-[23rem] flex-col items-center justify-center px-7 py-8 text-center">
        <p className="font-script text-[2.75rem] leading-none text-coal">Вот и весь год!</p>
        <p className="mt-5 text-[1.0625rem] leading-[1.55] text-pretty">
          Пусть он сложится именно так. А&nbsp;всё, чего нет в&nbsp;календаре, пусть приятно удивит.
        </p>
      </div>
    );
  }

  const month = MONTHS[step - 1];
  const weekday = WEEKDAYS[new Date(2027, step - 1, 1).getDay()];
  // Короткие предлоги и союзы не должны повисать в конце строки
  const shortWord = /(^|[\s«])([А-Яа-яЁё]{1,2})\s/g;
  const wish = month.wish.replace(shortWord, "$1$2\u00A0").replace(shortWord, "$1$2\u00A0");

  return (
    <div className="flex min-h-[23rem] flex-col items-center px-7 pt-5 pb-6 text-center">
      <p className={cn(META, "flex w-full justify-between")}>
        <span>2027</span>
        <span>
          {step} из {MONTHS.length}
        </span>
      </p>
      <div className="flex flex-1 flex-col items-center justify-center py-4">
        <h3 className="font-display text-[2.75rem] leading-none text-berry">{month.name}</h3>
        <span className="my-5 h-px w-12 bg-coal/25" />
        <p className="text-[1.0625rem] leading-[1.55] text-pretty">{wish}</p>
      </div>
      <p className="text-sm text-coal/70">
        1 {month.of} — {weekday}
      </p>
    </div>
  );
}

export default function Calendar() {
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState<{ step: number; key: number } | null>(null);

  const goTo = (next: number) => {
    if (next === step) return;
    // Листок улетает, только когда календарь листают вперёд
    if (next > step && step < BACKING) setLeaving({ step, key: Date.now() });
    setStep(next);
  };

  const tear = () => goTo(step >= BACKING ? 0 : step + 1);

  // Стопка оставшихся листков худеет с каждым оторванным
  const layers = Math.ceil((BACKING - step) / 2);
  const stack = [
    ...Array.from(
      { length: layers },
      (_, i) => `0 ${(i + 1) * 2}px 0 ${i % 2 ? "#fffdf6" : "#d6ccb8"}`,
    ),
    `0 ${layers * 2 + 24}px 36px -14px rgb(10 34 68 / 0.4)`,
  ].join(", ");

  const buttonLabel =
    step >= BACKING
      ? "Повесить календарь заново"
      : step === MONTHS.length
        ? "Оторвать последний листок"
        : "Оторвать листок";

  return (
    <section id="calendar" className="on-light relative overflow-hidden bg-snow text-coal">
      <div className="mx-auto grid max-w-6xl gap-x-20 gap-y-10 px-5 pt-16 pb-24 sm:px-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:grid-rows-[auto_auto] lg:pt-24 lg:pb-32">
        <div className="text-center lg:col-start-2 lg:row-start-1 lg:self-end lg:text-left">
          <h2 className="font-display text-[2.5rem] leading-[1.05] text-balance sm:text-5xl lg:text-6xl">
            Календарь на&nbsp;2027-й
          </h2>
          <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-pretty text-coal/80 lg:mx-0">
            В&nbsp;нём двенадцать листков — по&nbsp;пожеланию на&nbsp;каждый месяц. Отрывайте
            по&nbsp;одному или сразу откройте нужный.
          </p>
        </div>

        {/* Сам календарь */}
        <div className="flex justify-center lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-center">
          <div className="w-[min(88vw,22rem)] -rotate-1">
            <div className="relative z-10 flex h-16 items-center justify-between rounded-t-xl bg-berry px-5 text-paper shadow-[inset_0_-4px_0_rgba(0,0,0,0.16)]">
              <span className="h-3 w-3 rounded-full bg-snow shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]" />
              <span className="font-display text-2xl tracking-[0.08em]">2027</span>
              <span className="h-3 w-3 rounded-full bg-snow shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]" />
            </div>

            <div className="relative" style={{ perspective: "900px" }}>
              <div
                onClick={tear}
                aria-live="polite"
                aria-atomic="true"
                className={cn(
                  "cursor-pointer rounded-b-md border-t-2 border-dashed transition-shadow duration-500",
                  step >= BACKING ? "border-coal/10 bg-[#e6d5b0]" : "border-coal/15 bg-leaf",
                )}
                style={{ boxShadow: stack }}
              >
                <Leaf step={step} />
              </div>

              {leaving && (
                <div
                  key={leaving.key}
                  aria-hidden="true"
                  onAnimationEnd={() => setLeaving(null)}
                  className="leaf-tear absolute inset-0 rounded-b-md border-t-2 border-dashed border-coal/15 bg-leaf shadow-[0_10px_24px_-12px_rgba(10,34,68,0.45)]"
                >
                  <Leaf step={leaving.step} />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="text-center lg:col-start-2 lg:row-start-2 lg:self-start lg:text-left">
          <button
            type="button"
            onClick={tear}
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-berry px-6 py-3 font-medium text-white shadow-[0_10px_22px_-12px_rgba(171,43,28,0.9)] transition duration-200 hover:bg-berry-deep active:scale-[0.97]"
          >
            {buttonLabel}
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
              {step >= BACKING ? (
                <>
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </>
              ) : (
                <>
                  <path d="M12 5v14" />
                  <path d="m6 13 6 6 6-6" />
                </>
              )}
            </svg>
          </button>

          <nav aria-label="Месяцы" className="mx-auto mt-8 max-w-md lg:mx-0">
            <ul className="grid grid-cols-6 gap-1.5 sm:grid-cols-12 sm:gap-1">
              {MONTHS.map((month, i) => {
                const n = i + 1;
                const current = step === n;
                const torn = step > n;
                return (
                  <li key={month.short}>
                    <button
                      type="button"
                      onClick={() => goTo(n)}
                      aria-label={month.name}
                      aria-current={current ? "true" : undefined}
                      className={cn(
                        "flex h-10 w-full items-center justify-center rounded-md text-[0.8125rem] font-medium transition-colors duration-200",
                        current && "bg-coal text-snow",
                        torn && "bg-coal/10 text-coal/65 hover:bg-coal/15",
                        !current && !torn && "text-coal ring-1 ring-coal/20 ring-inset hover:bg-coal/5",
                      )}
                    >
                      {month.short}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}
