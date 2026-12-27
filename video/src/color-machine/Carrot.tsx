import { useCurrentFrame } from "remotion";
import { BEATS, COLORS, ease } from "./timing";

const BODY =
  "M-122 0 C-134 -72 134 -72 122 0 C118 150 62 310 0 390 C-62 310 -118 150 -122 0Z";

/**
 * GEÇİCİ çizim: renksiz havuç + yukarıdan aşağı ilerleyen turuncu boya.
 * Yapraklar renksiz kalır; yeşil, sonraki bir turun rengi.
 */
export const Carrot: React.FC = () => {
  const frame = useCurrentFrame();
  const edge = ease(frame, [BEATS.paint + 24, BEATS.celebrate - 8], [-75, 420]);
  const wave = (phase: number) => Math.sin(frame / 10 + phase) * 9;
  const cheer = ease(
    frame,
    [BEATS.celebrate, BEATS.celebrate + 16, BEATS.celebrate + 30],
    [1, 1.16, 1.12],
  );
  const glow = ease(frame, [BEATS.celebrate, BEATS.celebrate + 20], [0, 1]);

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <radialGradient id="carrot-glow">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.5" stopColor="#ffe9a0" stopOpacity={0.75} />
          <stop offset="1" stopColor="#ffe9a0" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="carrot-shade" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.35} />
          <stop offset="0.45" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.16} />
        </linearGradient>
        <clipPath id="painted">
          <path
            d={`M-160 -90 H160 V${edge + wave(0)} C 80 ${edge + 16 + wave(2)} -60 ${edge - 14 + wave(4)} -160 ${edge + wave(5)}Z`}
          />
        </clipPath>
      </defs>
      <circle
        cx={1590}
        cy={640}
        r={420}
        fill="url(#carrot-glow)"
        opacity={glow}
      />
      <ellipse cx={1590} cy={925} rx={150} ry={26} fill="#000" opacity={0.14} />
      <g
        style={{
          translate: "1590px 540px",
          scale: String(cheer),
          transformOrigin: "0px 380px",
        }}
      >
        <g fill="#c3c8cc" stroke="#aab0b5" strokeWidth={5}>
          <path d="M0 -30 C-110 -90 -130 -170 -95 -215 C-40 -180 -10 -110 0 -30Z" />
          <path d="M0 -30 C110 -90 130 -170 95 -215 C40 -180 10 -110 0 -30Z" />
          <path d="M0 -30 C-45 -120 -40 -210 0 -255 C40 -210 45 -120 0 -30Z" />
        </g>
        <path d={BODY} fill="#cfd3d6" />
        <g clipPath="url(#painted)">
          <path d={BODY} fill={COLORS.orange} />
        </g>
        <path d={BODY} fill="url(#carrot-shade)" />
        <g
          stroke="#000"
          strokeOpacity={0.16}
          strokeWidth={8}
          strokeLinecap="round"
          fill="none"
        >
          <path d="M-108 70 Q-80 82 -52 76" />
          <path d="M96 130 Q68 142 44 134" />
          <path d="M-76 200 Q-52 212 -30 204" />
        </g>
      </g>
      <path
        d="M1500 850 H1680 L1660 925 Q1658 940 1640 940 H1540 Q1522 940 1520 925Z"
        fill="#e6e2f8"
        stroke="#a79dd9"
        strokeWidth={6}
      />
    </svg>
  );
};
