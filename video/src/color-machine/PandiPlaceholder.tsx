import { useCurrentFrame } from "remotion";
import { BEATS, ease } from "./timing";

const DARK = "#3b3a44";

/**
 * GEÇİCİ yer tutucu; Pandi'nin nihai tasarımı DEĞİL.
 * Katman düzeni (gövde, kollar, baş, göz, ağız, papyon) assets-manifest.md ile
 * aynıdır; referans onaylanınca her grup kendi PNG'siyle değiştirilecek.
 */
export const PandiPlaceholder: React.FC<{ showLabel: boolean }> = ({
  showLabel,
}) => {
  const frame = useCurrentFrame();
  const { question, guess, mix, paint, celebrate } = BEATS;

  // Bakış yönü: havuç → tüpler → izleyici → hazne → havuç → izleyici
  const keys = [
    question,
    question + 12,
    guess,
    guess + 12,
    mix,
    mix + 12,
    paint,
    paint + 12,
    celebrate,
    celebrate + 10,
  ];
  const lookX = ease(frame, keys, [11, 11, 11, 0, 0, 11, 11, 12, 12, 0]);
  const lookY = ease(frame, keys, [4, -9, -9, 0, 0, 5, 5, 0, 0, 0]);
  const headTilt = ease(frame, keys, [5, -3, -3, -7, -7, 3, 3, 4, 4, 0]);

  const joy = ease(frame, [celebrate, celebrate + 14], [0, 1]);
  const jump = Math.abs(Math.sin((frame - celebrate) / 9.55)) * 46 * joy;
  const breathe = Math.sin(frame / 16) * 3;

  // Sağ el: soruda makineyi gösterir, tahminde çeneye yaklaşır.
  const rightArm =
    ease(
      frame,
      [
        question,
        question + 15,
        guess,
        guess + 15,
        mix,
        mix + 15,
        celebrate,
        celebrate + 14,
      ],
      [0, -75, -75, -30, -30, 0, 0, -140],
    ) +
    Math.sin(frame / 5) * 8 * joy;
  const leftArm =
    ease(frame, [celebrate, celebrate + 14], [0, 140]) -
    Math.sin(frame / 5) * 8 * joy;

  const blinking = joy < 0.5 && frame % 95 >= 70 && frame % 95 < 75;
  const talking = frame >= question + 10 && frame < guess - 10;
  const mouthOpen = talking ? 5 + Math.abs(Math.sin(frame / 3.2)) * 13 : 0;

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <ellipse
        cx={360}
        cy={930}
        rx={170 - jump}
        ry={26}
        fill="#000"
        opacity={0.14}
      />
      <g style={{ translate: `360px ${600 - jump}px` }}>
        {/* bacaklar */}
        <ellipse cx={-70} cy={300} rx={62} ry={42} fill={DARK} />
        <ellipse cx={70} cy={300} rx={62} ry={42} fill={DARK} />
        {/* gövde */}
        <ellipse cx={0} cy={190} rx={135} ry={130 + breathe} fill="#fdfdfd" />
        <path
          d="M-128 150 C-110 60 110 60 128 150 C70 176 -70 176 -128 150Z"
          fill={DARK}
        />
        {/* kollar: omuz pivotundan döner */}
        <g style={{ rotate: `${leftArm}deg`, transformOrigin: "-105px 115px" }}>
          <rect
            x={-142}
            y={95}
            width={66}
            height={155}
            rx={33}
            fill={DARK}
            style={{ rotate: "12deg", transformOrigin: "-105px 115px" }}
          />
        </g>
        <g style={{ rotate: `${rightArm}deg`, transformOrigin: "105px 115px" }}>
          <rect
            x={76}
            y={95}
            width={66}
            height={155}
            rx={33}
            fill={DARK}
            style={{ rotate: "-12deg", transformOrigin: "105px 115px" }}
          />
        </g>
        {/* baş */}
        <g
          style={{
            rotate: `${headTilt}deg`,
            translate: `0px ${-breathe}px`,
            transformOrigin: "0px 80px",
          }}
        >
          <circle cx={-125} cy={-155} r={54} fill={DARK} />
          <circle cx={125} cy={-155} r={54} fill={DARK} />
          <ellipse cx={0} cy={-55} rx={178} ry={152} fill="#ffffff" />
          <ellipse
            cx={-72}
            cy={-60}
            rx={46}
            ry={56}
            fill={DARK}
            style={{ rotate: "18deg", transformOrigin: "-72px -60px" }}
          />
          <ellipse
            cx={72}
            cy={-60}
            rx={46}
            ry={56}
            fill={DARK}
            style={{ rotate: "-18deg", transformOrigin: "72px -60px" }}
          />
          {joy >= 0.5 ? (
            <g fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round">
              <path d="M-94 -52 Q-70 -84 -46 -52" />
              <path d="M46 -52 Q70 -84 94 -52" />
            </g>
          ) : blinking ? (
            <g stroke="#fff" strokeWidth={8} strokeLinecap="round">
              <path d="M-92 -56 H-48" />
              <path d="M48 -56 H92" />
            </g>
          ) : (
            [-70, 70].map((x) => (
              <g key={x}>
                <circle cx={x} cy={-60} r={29} fill="#fff" />
                <circle cx={x + lookX} cy={-60 + lookY} r={17} fill="#222" />
                <circle cx={x + lookX + 6} cy={-67 + lookY} r={6} fill="#fff" />
              </g>
            ))
          )}
          <ellipse cx={-118} cy={4} rx={26} ry={17} fill="#ffb9bf" />
          <ellipse cx={118} cy={4} rx={26} ry={17} fill="#ffb9bf" />
          <ellipse cx={0} cy={-14} rx={20} ry={14} fill={DARK} />
          {joy >= 0.5 ? (
            <path d="M-46 14 H46 Q40 70 0 70 Q-40 70 -46 14Z" fill="#c9434c" />
          ) : talking ? (
            <ellipse cx={0} cy={32} rx={24} ry={mouthOpen} fill="#c9434c" />
          ) : (
            <path
              d="M-26 18 Q0 42 26 18"
              fill="none"
              stroke={DARK}
              strokeWidth={8}
              strokeLinecap="round"
            />
          )}
        </g>
        {/* kırmızı papyon */}
        <g fill="#e32636" stroke="#b3182a" strokeWidth={5}>
          <path d="M0 112 L-68 76 Q-82 112 -68 148Z" strokeLinejoin="round" />
          <path d="M0 112 L68 76 Q82 112 68 148Z" strokeLinejoin="round" />
          <circle cx={0} cy={112} r={20} />
        </g>
      </g>
      {showLabel ? (
        <g>
          <rect
            x={170}
            y={985}
            width={380}
            height={48}
            rx={24}
            fill="#3b3a44"
          />
          <text
            x={360}
            y={1018}
            textAnchor="middle"
            fontSize={26}
            fontWeight={800}
            fill="#fff"
          >
            GEÇİCİ – referans bekleniyor
          </text>
        </g>
      ) : null}
    </svg>
  );
};
