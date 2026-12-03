import { useLayoutEffect, useRef } from "react";
import cardArt from "../assets/card.jpg";
import { type CardParams, greetingLine, messageOf } from "../lib/card";
import { cn } from "../utils/cn";

type Props = {
  params: CardParams;
  flipped: boolean;
  /** Пока открытку не трогали, она один раз приоткрывается сама */
  hint: boolean;
  onFlip: () => void;
};

function Stamp() {
  return (
    <svg viewBox="0 0 80 104" className="pc-stamp-svg">
      <defs>
        {/* Перфорация: пунктир из круглых точек «выкусывает» край марки */}
        <mask id="stamp-perforation" maskUnits="userSpaceOnUse" x="-4" y="-4" width="88" height="112">
          <rect width="80" height="104" fill="#fff" />
          <rect
            width="80"
            height="104"
            fill="none"
            stroke="#000"
            strokeWidth="5"
            strokeDasharray="0 8"
            strokeLinecap="round"
          />
        </mask>
      </defs>
      <g mask="url(#stamp-perforation)">
        <rect width="80" height="104" fill="#fffaf0" />
        <rect x="8" y="8" width="64" height="88" fill="#cf3c27" />
        <text
          x="40"
          y="19.5"
          textAnchor="middle"
          className="font-sans"
          fontSize="6.5"
          fontWeight="600"
          letterSpacing="1.6"
          fill="#fff3d6"
        >
          ПОЧТА
        </text>
        <path
          d="M40 23.4l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5z"
          fill="#f6c453"
        />
        <path d="M40 33l9 14H31zM40 41l13 18H27zM40 51l17 22H23z" fill="#fff3d6" />
        <rect x="37.5" y="73" width="5" height="5" fill="#fff3d6" />
        <text x="40" y="91.5" textAnchor="middle" className="font-display" fontSize="11" fill="#fff3d6">
          2027
        </text>
      </g>
    </svg>
  );
}

function Postmark() {
  return (
    <svg viewBox="0 0 100 100" className="pc-postmark">
      <defs>
        <path id="postmark-ring" d="M15 50a35 35 0 1 1 70 0a35 35 0 1 1-70 0" />
      </defs>
      <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="50" cy="50" r="31" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <text className="font-sans" fontSize="7.4" fontWeight="600" fill="currentColor">
        <textPath href="#postmark-ring" textLength="212" lengthAdjust="spacing">
          С НОВЫМ ГОДОМ • С НОВЫМ СЧАСТЬЕМ •
        </textPath>
      </text>
      <text
        x="50"
        y="50"
        textAnchor="middle"
        className="font-sans"
        fontSize="10.5"
        fontWeight="600"
        fill="currentColor"
      >
        31.12.26
      </text>
      <text x="50" y="61" textAnchor="middle" className="font-sans" fontSize="7.5" fill="currentColor">
        24:00
      </text>
    </svg>
  );
}

export default function Postcard({ params, flipped, hint, onFlip }: Props) {
  const backRef = useRef<HTMLDivElement>(null);

  // Длинное обращение, подпись и постскриптум вместе могут не поместиться —
  // тогда почерк на обороте становится чуть мельче, пока всё не войдёт
  useLayoutEffect(() => {
    const back = backRef.current;
    if (!back) return;

    const fit = () => {
      let scale = 1;
      back.style.setProperty("--fit", "1");
      while (back.scrollHeight > back.clientHeight + 1 && scale > 0.64) {
        scale -= 0.03;
        back.style.setProperty("--fit", scale.toFixed(2));
      }
    };

    fit();
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) fit();
    });
    const observer = new ResizeObserver(fit);
    observer.observe(back);

    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [params.to, params.from, params.ps, params.tone]);

  return (
    <div className="card-size">
      <div className="card-scene card-enter">
        <div
          className={cn("card-inner", flipped && "is-flipped", hint && "card-peek")}
          onClick={onFlip}
        >
          {/* Лицевая сторона */}
          <div className="card-face card-front paper" aria-hidden={flipped}>
            <div className="card-art">
              <img
                src={cardArt}
                width={900}
                height={1259}
                decoding="async"
                alt="Зимняя ночь: бревенчатый дом со светящимися окнами, наряженная ёлка в огнях и снегирь на заснеженной ветке"
              />
              <p className="front-script">
                С&nbsp;Новым
                <br />
                годом!
              </p>
              <p className="front-year">2027</p>
            </div>
          </div>

          {/* Оборот */}
          <div ref={backRef} className="card-face card-back paper" aria-hidden={!flipped}>
            <div className="pc-top">
              <div className="pc-address">
                <p className="pc-label">Почтовая карточка</p>
                <dl>
                  <div className="pc-addr">
                    <dt>Куда</dt>
                    <dd>в новый, 2027-й год</dd>
                  </div>
                  <div className="pc-addr">
                    <dt>Кому</dt>
                    <dd>хорошему человеку</dd>
                  </div>
                </dl>
              </div>
              <div className="pc-stamp" aria-hidden="true">
                <Stamp />
                <Postmark />
              </div>
            </div>

            {/* Без постскриптума и длинного обращения места больше — почерк крупнее */}
            <div className={cn("pc-letter", !params.ps && params.to.length <= 12 && "is-roomy")}>
              <p className="pc-greet">{greetingLine(params.to)}</p>
              <p className="pc-msg">{messageOf(params.tone)}</p>
              {params.ps && <p className="pc-ps">P.&nbsp;S. {params.ps}</p>}
            </div>

            <div className="pc-bottom">
              <div className="pc-index" aria-hidden="true">
                {"010127".split("").map((digit, i) => (
                  <span key={i}>{digit}</span>
                ))}
              </div>
              <p className="pc-sign">{params.from ? `С теплом, ${params.from}` : "С теплом!"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
