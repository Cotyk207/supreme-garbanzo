export type CardParams = {
  /** Обращение: «Маша», «Мама», «Дорогие коллеги» */
  to: string;
  /** Подпись отправителя */
  from: string;
  /** Пара слов от себя — постскриптум на обороте */
  ps: string;
};

export const LIMITS = { to: 32, from: 32, ps: 120 } as const;

/** Полночь 1 января 2027 года по местному времени того, кто смотрит открытку */
export const NEW_YEAR_MS = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

export const MESSAGE =
  "Пусть 2027-й будет щедрым на хорошие новости, встречи с\u00A0близкими и\u00A0спокойные вечера. Пусть задуманное получается, а\u00A0дома будет тепло и\u00A0пахнет мандаринами.";

const clean = (value: string | null, max: number) =>
  (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export function readParams(): CardParams {
  const query = new URLSearchParams(window.location.search);
  return {
    to: clean(query.get("to"), LIMITS.to),
    from: clean(query.get("from"), LIMITS.from),
    ps: clean(query.get("ps"), LIMITS.ps),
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
