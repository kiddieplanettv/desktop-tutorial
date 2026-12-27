import { useCurrentFrame } from "remotion";
import { BEATS, COLORS, ease } from "./timing";

const TANK = { x: 770, y: 545, w: 340, h: 295 };

const Tube: React.FC<{
  id: string;
  x: number;
  color: string;
  appearAt: number;
}> = ({ id, x, color, appearAt }) => {
  const frame = useCurrentFrame();
  const awake = ease(frame, [appearAt, appearAt + 25], [0, 1]);
  const pop = ease(frame, [appearAt, appearAt + 14, appearAt + 30], [0, 1, 0]);
  const level = ease(frame, [BEATS.mix + 5, BEATS.mix + 75], [1, 0.12]);
  const liquidHeight = 216 * level;

  return (
    <g
      style={{
        scale: String(1 + pop * 0.12),
        transformOrigin: `${x}px 355px`,
      }}
    >
      <defs>
        <clipPath id={`tube-${id}`}>
          <rect x={x - 55} y={240} width={110} height={226} rx={42} />
        </clipPath>
        <radialGradient id={`halo-${id}`}>
          <stop offset="0" stopColor={color} stopOpacity={0.55} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse
        cx={x}
        cy={355}
        rx={140}
        ry={190}
        fill={`url(#halo-${id})`}
        opacity={awake * ease(frame, [BEATS.mix, BEATS.mix + 60], [1, 0])}
      />
      <rect x={x - 55} y={240} width={110} height={226} rx={42} fill="#fff" />
      <g clipPath={`url(#tube-${id})`}>
        <rect
          x={x - 55}
          y={466 - liquidHeight}
          width={110}
          height={liquidHeight}
          fill={color}
          opacity={0.22 + awake * 0.78}
        />
        <rect
          x={x - 38}
          y={262}
          width={16}
          height={160}
          rx={8}
          fill="#fff"
          opacity={0.55}
        />
      </g>
      <rect
        x={x - 55}
        y={240}
        width={110}
        height={226}
        rx={42}
        fill="none"
        stroke="#8f86c4"
        strokeWidth={8}
      />
      <rect x={x - 42} y={214} width={84} height={34} rx={14} fill="#7a70b8" />
    </g>
  );
};

/** Şeffaf boru; boya baştan sona dolar, sonra kuyruğu boşalır. */
const Pipe: React.FC<{
  d: string;
  color: string;
  start: number;
  stop: number;
}> = ({ d, color, start, stop }) => {
  const frame = useCurrentFrame();
  const head = ease(frame, [start, start + 14], [0, 1]);
  const tail = ease(frame, [stop, stop + 14], [0, 1]);
  const length = head - tail;

  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke="#8f86c4" strokeWidth={46} />
      <path d={d} stroke="#f4f2ff" strokeWidth={32} />
      {length > 0.001 ? (
        <path
          d={d}
          pathLength={1}
          stroke={color}
          strokeWidth={26}
          strokeDasharray={`${length} 2`}
          strokeDashoffset={-tail}
        />
      ) : null}
    </g>
  );
};

const Tank: React.FC = () => {
  const frame = useCurrentFrame();
  const fill = ease(
    frame,
    [BEATS.mix + 14, BEATS.mix + 82, BEATS.paint + 5, BEATS.celebrate - 15],
    [0, 0.78, 0.78, 0.2],
  );
  const mixed = ease(frame, [BEATS.mix + 45, BEATS.mix + 84], [0, 1]);
  const surface = TANK.y + TANK.h * (1 - fill);
  const bottom = TANK.y + TANK.h;
  const middle = TANK.x + TANK.w / 2;
  const wave = (phase: number) => Math.sin(frame / 9 + phase) * 7;

  // Boya düşüşü: borunun ağzından haznedeki yüzeye (sonra tabana) kadar.
  const drop = ease(frame, [BEATS.mix + 14, BEATS.mix + 22], [0, 1]);
  const dropEnd = ease(frame, [BEATS.mix + 76, BEATS.mix + 86], [0, 1]);
  const dropTop = TANK.y + (surface - TANK.y) * dropEnd;
  const dropBottom = TANK.y + (surface - TANK.y) * drop;

  const question =
    ease(frame, [BEATS.guess, BEATS.guess + 15], [0, 1]) *
    ease(frame, [BEATS.mix - 12, BEATS.mix], [1, 0]);

  return (
    <g>
      <defs>
        <clipPath id="tank">
          <rect x={TANK.x} y={TANK.y} width={TANK.w} height={TANK.h} rx={70} />
        </clipPath>
        <clipPath id="tank-liquid">
          <path
            d={`M${TANK.x} ${surface + wave(0)} C ${TANK.x + 110} ${surface + wave(2)} ${TANK.x + 230} ${surface + wave(4)} ${TANK.x + TANK.w} ${surface + wave(6)} V${bottom} H${TANK.x}Z`}
          />
        </clipPath>
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={16} />
        </filter>
      </defs>
      <rect
        x={TANK.x}
        y={TANK.y}
        width={TANK.w}
        height={TANK.h}
        rx={70}
        fill="#ffffff"
        opacity={0.8}
      />
      <g clipPath="url(#tank)">
        {dropBottom > dropTop ? (
          <>
            <rect
              x={848}
              y={dropTop}
              width={26}
              height={dropBottom - dropTop + 12}
              rx={13}
              fill={COLORS.red}
            />
            <rect
              x={1006}
              y={dropTop}
              width={26}
              height={dropBottom - dropTop + 12}
              rx={13}
              fill={COLORS.yellow}
            />
          </>
        ) : null}
        {fill > 0 ? (
          <g clipPath="url(#tank-liquid)">
            <rect
              x={TANK.x}
              y={TANK.y}
              width={TANK.w}
              height={TANK.h}
              fill={COLORS.red}
            />
            <g filter="url(#soft)" fill={COLORS.yellow}>
              <path
                d={`M${middle + wave(0) * 5} ${TANK.y - 40} Q ${middle - 90 + wave(1) * 8} ${bottom - 150} ${middle + wave(2) * 6} ${bottom + 40} H${TANK.x + TANK.w + 40} V${TANK.y - 40}Z`}
              />
              <circle
                cx={middle + Math.cos(frame / 10) * 95}
                cy={bottom - 100 + Math.sin(frame / 10) * 55}
                r={44}
              />
              <circle
                cx={middle + Math.cos(frame / 10 + Math.PI) * 95}
                cy={bottom - 100 + Math.sin(frame / 10 + Math.PI) * 55}
                r={48}
                fill={COLORS.red}
              />
            </g>
            <rect
              x={TANK.x}
              y={TANK.y}
              width={TANK.w}
              height={TANK.h}
              fill={COLORS.orange}
              opacity={mixed}
            />
          </g>
        ) : null}
      </g>
      <text
        x={middle}
        y={TANK.y + 222}
        textAnchor="middle"
        fontSize={220}
        fontWeight={800}
        fill="#7a70b8"
        opacity={question}
        style={{
          scale: String(1 + Math.sin((frame - BEATS.guess) / 14) * 0.035),
          transformOrigin: `${middle}px ${TANK.y + TANK.h / 2}px`,
        }}
      >
        ?
      </text>
      <rect
        x={TANK.x + 32}
        y={TANK.y + 60}
        width={18}
        height={150}
        rx={9}
        fill="#fff"
        opacity={0.7}
      />
      <rect
        x={TANK.x}
        y={TANK.y}
        width={TANK.w}
        height={TANK.h}
        rx={70}
        fill="none"
        stroke="#8f86c4"
        strokeWidth={10}
      />
    </g>
  );
};

/** Nozuldan havucun omzuna uzanan boya akışı. */
const Spray: React.FC = () => {
  const frame = useCurrentFrame();
  const head = ease(frame, [BEATS.paint + 14, BEATS.paint + 24], [0, 1]);
  const tail = ease(
    frame,
    [BEATS.celebrate - 22, BEATS.celebrate - 10],
    [0, 1],
  );
  const length = head - tail;
  if (length <= 0.001) {
    return null;
  }

  return (
    <path
      d={`M1392 478 Q 1450 ${470 + Math.sin(frame / 4) * 3} 1482 535`}
      pathLength={1}
      fill="none"
      stroke={COLORS.orange}
      strokeWidth={26 + Math.sin(frame / 3) * 2}
      strokeDasharray={`${length} 2`}
      strokeDashoffset={-tail}
    />
  );
};

/** Boya makinesi. Gövde görseli sonradan değişebilir; sıvılar kodda kalır. */
export const Machine: React.FC = () => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <defs>
      <linearGradient id="body" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#efecff" />
        <stop offset="1" stopColor="#bdb4e6" />
      </linearGradient>
    </defs>
    <ellipse cx={940} cy={922} rx={350} ry={34} fill="#000" opacity={0.14} />
    <rect x={690} y={870} width={90} height={56} rx={22} fill="#7a70b8" />
    <rect x={1100} y={870} width={90} height={56} rx={22} fill="#7a70b8" />
    <rect
      x={650}
      y={400}
      width={580}
      height={490}
      rx={90}
      fill="url(#body)"
      stroke="#a79dd9"
      strokeWidth={6}
    />
    <Pipe
      d="M770 460 V485 Q770 505 800 505 H841 Q861 505 861 525 V550"
      color={COLORS.red}
      start={BEATS.mix}
      stop={BEATS.mix + 66}
    />
    <Pipe
      d="M1110 460 V485 Q1110 505 1080 505 H1039 Q1019 505 1019 525 V550"
      color={COLORS.yellow}
      start={BEATS.mix}
      stop={BEATS.mix + 66}
    />
    <Pipe
      d="M1105 780 H1270 Q1310 780 1310 740 V518 Q1310 478 1350 478 H1392"
      color={COLORS.orange}
      start={BEATS.paint}
      stop={BEATS.celebrate - 36}
    />
    <Tube id="red" x={770} color={COLORS.red} appearAt={BEATS.question + 5} />
    <Tube
      id="yellow"
      x={1110}
      color={COLORS.yellow}
      appearAt={BEATS.question + 30}
    />
    <Tank />
    <Spray />
    <rect x={1376} y={446} width={26} height={64} rx={10} fill="#7a70b8" />
  </svg>
);
