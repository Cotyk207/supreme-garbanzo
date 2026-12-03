const COLORS = ["#f6c453", "#ec5840", "#fff3d6", "#7fd1a6"];
const TILE = 180;
const SAG = 44;
const TILES = 16;
const BULBS = [0.125, 0.375, 0.625, 0.875];

/** Точка на провисающем проводе (квадратичная кривая) и наклон лампочки в ней */
function pointAt(t: number) {
  const slope = (2 * SAG * (1 - 2 * t)) / TILE;
  return {
    x: TILE * t,
    y: 4 + 2 * SAG * t * (1 - t),
    angle: ((Math.atan(slope) * 180) / Math.PI) * 0.6,
  };
}

export default function Garland() {
  return (
    <div
      aria-hidden="true"
      className="rise pointer-events-none absolute inset-x-0 top-0 z-[15] flex justify-center overflow-hidden pb-6"
    >
      <svg width="0" height="0" className="absolute">
        <defs>
          {COLORS.map((color, i) => (
            <radialGradient key={color} id={`bulb-glow-${i}`}>
              <stop offset="0" stopColor={color} stopOpacity="0.75" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
      </svg>

      {Array.from({ length: TILES }, (_, tile) => (
        <svg
          key={tile}
          width={TILE}
          height={56}
          viewBox={`0 0 ${TILE} 56`}
          className="shrink-0 overflow-visible"
        >
          <path
            d={`M0 4 Q${TILE / 2} ${4 + SAG} ${TILE} 4`}
            fill="none"
            stroke="#010d1c"
            strokeWidth="1.6"
          />
          {BULBS.map((t, bulb) => {
            const point = pointAt(t);
            const n = tile * BULBS.length + bulb;
            const color = n % COLORS.length;
            return (
              <g
                key={bulb}
                transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) rotate(${point.angle.toFixed(1)})`}
              >
                <g
                  className="bulb"
                  style={{
                    animationDelay: `${((n * 0.43) % 3).toFixed(2)}s`,
                    animationDuration: `${(2.4 + (n % 5) * 0.5).toFixed(1)}s`,
                  }}
                >
                  <circle cx="0" cy="11" r="17" fill={`url(#bulb-glow-${color})`} />
                  <ellipse cx="0" cy="11" rx="4.6" ry="6.6" fill={COLORS[color]} />
                </g>
                <rect x="-2.4" y="0.5" width="4.8" height="4.6" rx="1" fill="#010d1c" />
              </g>
            );
          })}
        </svg>
      ))}
    </div>
  );
}
