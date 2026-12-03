import { Fragment, type FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { LIMITS, TONES, type ToneId, buildLink, greetingLine, messageOf } from "../lib/card";

const FROM_KEY = "ny2027-from";
const SHARE_TEXT = "С Новым годом! Тебе открытка:";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Запасной путь для встроенных окон и небезопасного контекста
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

const FIELD =
  "mt-2 block w-full rounded-xl border-0 bg-paper px-4 py-3 text-[1.0625rem] text-coal placeholder:text-coal/50";

const CHIP =
  "inline-flex min-h-10 items-center rounded-full px-4 py-2 text-sm font-medium ring-1 ring-paper/50 ring-inset transition-colors hover:bg-paper/10 peer-checked:bg-paper peer-checked:text-berry-deep peer-checked:ring-paper peer-checked:hover:bg-paper peer-focus-visible:ring-2 peer-focus-visible:ring-lamp";

const LINK =
  "rounded-sm py-2 font-medium underline decoration-paper/45 decoration-1 underline-offset-[6px] transition-colors hover:decoration-lamp";

/** Телефон или планшет: мессенджеры там живут в приложениях, а не в браузере */
function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  // iPad с iPadOS притворяется компьютером — узнаём его по сенсорному экрану
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}

const APP_FALLBACK_MS = 2000;

/**
 * Ссылка ведёт прямо в приложение. Если оно не открылось (его нет или человек отказался),
 * через пару секунд показываем веб-версию мессенджера.
 */
function openWebIfAppDidNotOpen(webUrl: string): void {
  let appOpened = false;
  const mark = () => {
    appOpened = true;
  };
  document.addEventListener("visibilitychange", mark);
  window.addEventListener("pagehide", mark);
  window.setTimeout(() => {
    document.removeEventListener("visibilitychange", mark);
    window.removeEventListener("pagehide", mark);
    if (!appOpened && document.visibilityState === "visible") window.location.assign(webUrl);
  }, APP_FALLBACK_MS);
}

type Quick =
  /** Приложение с готовым текстом; веб-версия — на случай, если приложение не открылось */
  | { name: string; kind: "app"; app: string; web: string }
  /** Системное меню «Поделиться»: в нём выбирают ВКонтакте и получателя сообщения */
  | { name: string; kind: "share" }
  /** Страница в браузере — на компьютере и там, где нет меню «Поделиться» */
  | { name: string; kind: "web"; href: string };

export default function Share() {
  const id = useId();
  const [to, setTo] = useState("");
  const [from, setFrom] = useState(() => {
    try {
      return localStorage.getItem(FROM_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [ps, setPs] = useState("");
  const [tone, setTone] = useState<ToneId>("all");
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [copiedOnce, setCopiedOnce] = useState(false);
  const toRef = useRef<HTMLInputElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);

  const link = useMemo(() => buildLink({ to, from, ps, tone }), [to, from, ps, tone]);
  const encoded = encodeURIComponent(link);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  // На телефоне ведём прямо в приложения, чтобы не открывался браузер.
  // У ВКонтакте ссылки на отправку сообщения нет — его выбирают в системном меню «Поделиться».
  const mobile = isMobileDevice();
  const vkViaShare = mobile && canShare;
  const text = encodeURIComponent(SHARE_TEXT);
  const message = encodeURIComponent(`${SHARE_TEXT} ${link}`);
  const telegramWeb = `https://t.me/share/url?url=${encoded}&text=${text}`;
  const whatsappWeb = `https://wa.me/?text=${message}`;
  const vkWeb = `https://vk.com/share.php?url=${encoded}&title=${encodeURIComponent("С Новым 2027 годом!")}`;

  const quick: Quick[] = [
    mobile
      ? { name: "Telegram", kind: "app", app: `tg://msg_url?url=${encoded}&text=${text}`, web: telegramWeb }
      : { name: "Telegram", kind: "web", href: telegramWeb },
    mobile
      ? { name: "WhatsApp", kind: "app", app: `whatsapp://send?text=${message}`, web: whatsappWeb }
      : { name: "WhatsApp", kind: "web", href: whatsappWeb },
    vkViaShare ? { name: "ВКонтакте", kind: "share" } : { name: "ВКонтакте", kind: "web", href: vkWeb },
  ];

  const name = to.replace(/\s+/g, " ").trim();
  const signature = from.replace(/\s+/g, " ").trim();
  const note = ps.replace(/\s+/g, " ").trim();

  useEffect(() => {
    try {
      localStorage.setItem(FROM_KEY, signature);
    } catch {
      /* хранилище недоступно — не страшно */
    }
  }, [signature]);

  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2800);
    return () => window.clearTimeout(timer);
  }, [status]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (await copyText(link)) {
      setStatus("copied");
      setCopiedOnce(true);
    } else {
      setStatus("failed");
      linkRef.current?.focus();
      linkRef.current?.select();
    }
  };

  const onShare = async () => {
    try {
      await navigator.share({ title: "С Новым годом!", text: SHARE_TEXT, url: link });
    } catch {
      /* человек передумал делиться */
    }
  };

  const next = () => {
    setTo("");
    setPs("");
    setStatus("idle");
    toRef.current?.focus();
  };

  return (
    <section id="share" className="relative bg-berry-deep text-paper">
      {/* Край, вырезанный фигурными ножницами */}
      <svg aria-hidden="true" className="absolute inset-x-0 -top-[11px] h-3 w-full">
        <defs>
          <pattern id="pinked-edge" width="24" height="12" patternUnits="userSpaceOnUse">
            <path d="M0 12 12 0l12 12z" fill="#ab2b1c" />
          </pattern>
        </defs>
        <rect width="100%" height="12" fill="url(#pinked-edge)" />
      </svg>

      <div className="mx-auto grid max-w-6xl gap-x-20 gap-y-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
        <div>
          <h2 className="font-display text-[2.5rem] leading-[1.05] text-balance sm:text-5xl lg:text-6xl">
            Поздравьте своих
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-pretty text-paper/90">
            Подпишите открытку — и&nbsp;ссылка готова. Каждому можно сделать свою: с&nbsp;именем
            и&nbsp;парой слов от&nbsp;себя. А&nbsp;без имени она подойдёт всем сразу — удобно
            для общего чата.
          </p>

          <form id={`${id}-form`} onSubmit={onSubmit} className="mt-10 max-w-md space-y-6">
            <fieldset>
              <legend className="font-medium">Текст пожелания</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {TONES.map((item) => (
                  <label key={item.id} className="cursor-pointer">
                    <input
                      type="radio"
                      name="tone"
                      value={item.id}
                      checked={tone === item.id}
                      onChange={() => setTone(item.id)}
                      className="peer sr-only"
                    />
                    <span className={CHIP}>{item.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor={`${id}-to`} className="font-medium">
                Кому
              </label>
              <input
                ref={toRef}
                id={`${id}-to`}
                type="text"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                maxLength={LIMITS.to}
                autoComplete="off"
                placeholder="Маша"
                aria-describedby={`${id}-to-hint`}
                className={FIELD}
              />
              <p id={`${id}-to-hint`} className="mt-2 text-sm text-paper/85">
                Имя или обращение, как в&nbsp;начале письма: «Мама», «Дорогие коллеги».
              </p>
            </div>

            <div>
              <label htmlFor={`${id}-from`} className="font-medium">
                От кого
              </label>
              <input
                id={`${id}-from`}
                type="text"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                maxLength={LIMITS.from}
                autoComplete="off"
                placeholder="Саша"
                aria-describedby={`${id}-from-hint`}
                className={FIELD}
              />
              <p id={`${id}-from-hint`} className="mt-2 text-sm text-paper/85">
                Подпись в&nbsp;конце открытки.
              </p>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor={`${id}-ps`} className="font-medium">
                  Пара слов от себя
                </label>
                <span className="text-sm tabular-nums text-paper/85">
                  {ps.length}/{LIMITS.ps}
                </span>
              </div>
              <textarea
                id={`${id}-ps`}
                value={ps}
                onChange={(event) => setPs(event.target.value)}
                maxLength={LIMITS.ps}
                rows={3}
                placeholder="Спасибо за этот год!"
                aria-describedby={`${id}-ps-hint`}
                className={`${FIELD} resize-none`}
              />
              <p id={`${id}-ps-hint`} className="mt-2 text-sm text-paper/85">
                Необязательно. Появится на&nbsp;обороте как постскриптум.
              </p>
            </div>
          </form>
        </div>

        <div className="lg:pt-4">
          {/* Живой черновик оборота */}
          <div className="paper mx-auto max-w-md rotate-1 rounded-md px-7 pt-6 pb-7 text-ink shadow-[0_24px_40px_-20px_rgba(40,6,2,0.7)] lg:mx-0">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-berry">
              Так будет на обороте
            </p>
            <div className="mt-4 font-script">
              <p className="text-[1.75rem] leading-[1.1] break-words">{greetingLine(name)}</p>
              <p className="mt-2 text-[1.3125rem] leading-[1.3]">{messageOf(tone)}</p>
              {note && (
                <p className="mt-2 text-[1.1875rem] leading-[1.28] break-words">P.&nbsp;S. {note}</p>
              )}
              <p className="mt-3 text-right text-2xl leading-[1.1] break-words">
                {signature ? `С теплом, ${signature}` : "С теплом!"}
              </p>
            </div>
          </div>

          <div className="mx-auto mt-10 max-w-md lg:mx-0">
            <label htmlFor={`${id}-link`} className="font-medium">
              Ссылка на открытку
            </label>
            <input
              ref={linkRef}
              id={`${id}-link`}
              type="text"
              readOnly
              value={link}
              onFocus={(event) => event.currentTarget.select()}
              className="mt-2 block w-full truncate rounded-xl border border-paper/35 bg-black/20 px-4 py-3 text-[0.9375rem] text-paper"
            />

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button
                type="submit"
                form={`${id}-form`}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-lamp px-6 py-3 font-semibold text-coal shadow-[0_10px_22px_-12px_rgba(40,6,2,0.9)] transition duration-200 hover:bg-[#ffd772] active:scale-[0.97]"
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
                  {status === "copied" ? (
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  ) : (
                    <>
                      <rect x="9" y="9" width="11" height="11" rx="2" />
                      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
                    </>
                  )}
                </svg>
                {status === "copied" ? "Скопировано" : "Скопировать ссылку"}
              </button>

              {canShare && (
                <button
                  type="button"
                  onClick={onShare}
                  className="inline-flex min-h-12 items-center rounded-full px-5 py-3 font-medium text-paper ring-1 ring-paper/50 ring-inset transition duration-200 hover:bg-paper/10 active:scale-[0.97]"
                >
                  Поделиться
                </button>
              )}

              <a href={link} target="_blank" rel="noreferrer" className={LINK}>
                Посмотреть
              </a>
            </div>

            <p role="status" className="mt-4 min-h-6 text-sm text-paper/90">
              {status === "copied" && "Готово — вставьте ссылку в сообщение."}
              {status === "failed" &&
                "Не получилось скопировать автоматически. Ссылка выделена — скопируйте её вручную."}
            </p>

            <p className="mt-2 text-sm text-paper/90">
              Или отправьте сразу:{" "}
              {quick.map((item, i) => (
                <Fragment key={item.name}>
                  {i > 0 && " · "}
                  {item.kind === "share" ? (
                    <button
                      type="button"
                      onClick={onShare}
                      title="Откроется меню «Поделиться» — выберите в нём ВКонтакте"
                      className={LINK}
                    >
                      {item.name}
                    </button>
                  ) : item.kind === "app" ? (
                    <a href={item.app} onClick={() => openWebIfAppDidNotOpen(item.web)} className={LINK}>
                      {item.name}
                    </a>
                  ) : (
                    <a href={item.href} target="_blank" rel="noopener noreferrer" className={LINK}>
                      {item.name}
                    </a>
                  )}
                </Fragment>
              ))}
            </p>

            <p className="mt-1 text-sm text-paper/75">
              {mobile
                ? "Telegram и WhatsApp откроются приложением с готовым текстом — выберите, кому отправить."
                : "Откроется мессенджер с готовым текстом — выберите, кому отправить."}
              {vkViaShare && " ВКонтакте — через меню «Поделиться»."}
            </p>

            {copiedOnce && (
              <button type="button" onClick={next} className={`mt-2 text-left ${LINK}`}>
                Подписать открытку для следующего
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
