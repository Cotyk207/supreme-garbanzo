export const TONES = [
  {
    id: "all",
    label: "Всем",
    text: "Пусть 2027-й будет щедрым на хорошие новости, встречи с\u00A0близкими и\u00A0спокойные вечера. Пусть задуманное получается, а\u00A0дома будет тепло и\u00A0пахнет мандаринами.",
  },
  {
    id: "friend",
    label: "Друзьям",
    text: "Пусть 2027-й принесёт больше поводов встречаться и\u00A0смеяться до\u00A0слёз. Пусть всё задуманное получится, а\u00A0рядом всегда будут люди, с\u00A0которыми легко и\u00A0тепло.",
  },
  {
    id: "work",
    label: "Коллегам",
    text: "Пусть 2027-й будет годом задач, которые хочется решать, и\u00A0результатов, которыми не\u00A0стыдно гордиться. Спасибо за\u00A0совместную работу — и\u00A0с\u00A0Новым годом!",
  },
  {
    id: "love",
    label: "Любимому человеку",
    text: "С\u00A0тобой любой день — уже праздник. Пусть 2027-й принесёт нам больше счастья, уютных вечеров и\u00A0поездок, о\u00A0которых мы мечтаем. Люблю тебя.",
  },
  {
    id: "family",
    label: "Родным",
    text: "Спасибо за\u00A0тепло, заботу и\u00A0веру в\u00A0меня. Пусть 2027-й будет спокойным и\u00A0радостным, а\u00A0мы постараемся чаще приезжать, звонить и\u00A0говорить, как сильно вас любим.",
  },
] as const;

export type ToneId = (typeof TONES)[number]["id"];
export const DEFAULT_TONE: ToneId = "all";

export type CardParams = {
  /** Обращение: «Маша», «Мама», «Дорогие коллеги» */
  to: string;
  /** Подпись отправителя */
  from: string;
  /** Пара слов от себя — постскриптум на обороте */
  ps: string;
  /** Какой текст пожелания на обороте */
  tone: ToneId;
};

export const LIMITS = { to: 32, from: 32, ps: 120 } as const;

/** Полночь 1 января 2027 года по местному времени того, кто смотрит открытку */
export const NEW_YEAR_MS = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

export function messageOf(tone: ToneId): string {
  return (TONES.find((item) => item.id === tone) ?? TONES[0]).text;
}

const clean = (value: string | null, max: number) =>
  (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

const isTone = (value: string | null): value is ToneId =>
  TONES.some((item) => item.id === value);

export function readParams(): CardParams {
  const query = new URLSearchParams(window.location.search);
  const tone = query.get("w");
  return {
    to: clean(query.get("to"), LIMITS.to),
    from: clean(query.get("from"), LIMITS.from),
    ps: clean(query.get("ps"), LIMITS.ps),
    tone: isTone(tone) ? tone : DEFAULT_TONE,
  };
}

export function buildLink(params: CardParams): string {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";

  const query = new URLSearchParams();
  const to = clean(params.to, LIMITS.to);
  const from = clean(params.from, LIMITS.from);
  const ps = clean(params.ps, LIMITS.ps);
  if (to) query.set("to", to);
  if (from) query.set("from", from);
  if (ps) query.set("ps", ps);
  if (params.tone !== DEFAULT_TONE) query.set("w", params.tone);

  const tail = query.toString();
  return url.toString() + (tail ? `?${tail}` : "");
}

/** Обращение в звательной позиции не требует склонения имени */
export function greetingLine(to: string): string {
  return to ? `${to}, с\u00A0Новым годом!` : "С\u00A0Новым годом!";
}

/** plural(3, ["день", "дня", "дней"]) → "дня" */
export function plural(n: number, forms: [string, string, string]): string {
  const mod100 = Math.abs(n) % 100;
  const mod10 = mod100 % 10;
  if (mod100 > 10 && mod100 < 20) return forms[2];
  if (mod10 === 1) return forms[0];
  if (mod10 > 1 && mod10 < 5) return forms[1];
  return forms[2];
}
