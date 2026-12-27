import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { useBeats } from "./beats";
import { ease, type Mix } from "./timing";

// Hazne penceresi; kenarları machine/front.png çerçevesinin altında kalır.
const TANK = { x: 766, y: 542, w: 348, h: 300 };
const BOTTOM = 828; // çerçevenin iç alt kenarı
const CEILING = 556;

/** Cam ve sıvıyı yuvarlak gösteren yatay gölge–parlama geçişi. */
const Shading: React.FC = () => (
  <defs>
    <linearGradient id="cylinder" x1="0" x2="1">
      <stop offset="0" stopColor="#2a1550" stopOpacity={0.34} />
      <stop offset="0.16" stopColor="#fff" stopOpacity={0.12} />
      <stop offset="0.3" stopColor="#fff" stopOpacity={0.34} />
      <stop offset="0.48" stopColor="#fff" stopOpacity={0} />
      <stop offset="0.8" stopColor="#2a1550" stopOpacity={0.1} />
      <stop offset="1" stopColor="#2a1550" stopOpacity={0.36} />
    </linearGradient>
    <linearGradient id="depth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity={0.2} />
      <stop offset="0.35" stopColor="#fff" stopOpacity={0} />
      <stop offset="1" stopColor="#7a1a00" stopOpacity={0.24} />
    </linearGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={15} />
    </filter>
    <filter id="softer" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={6} />
    </filter>
  </defs>
);

const Jar: React.FC<{
  readonly id: string;
  readonly x: number;
  readonly color: string;
  readonly dark: string;
  readonly appearAt: number;
}> = ({ id, x, color, dark, appearAt }) => {
  const BEATS = useBeats();
  const frame = useCurrentFrame();
  const awake = ease(frame, [appearAt, appearAt + 22], [0, 1]);
  const draining = ease(frame, [BEATS.mix, BEATS.mix + 40], [0, 1]);
  const level = ease(frame, [BEATS.mix + 4, BEATS.mix + 74], [1, 0.1]);
  // Beklemede iki tüp sırayla, çok yavaş ışır.
  const pulse =
    0.8 + 0.2 * Math.sin((frame - appearAt) / 15 + (id === "left" ? 0 : 3.14));
  const top = 274 + (452 - 274) * (1 - level);
  const slosh = Math.sin(frame / 7) * 2 * draining * level;

  return (
    <g>
      <defs>
        <clipPath id={`jar-${id}`}>
          <rect x={x - 53} y={246} width={106} height={224} rx={16} />
        </clipPath>
        <radialGradient id={`halo-${id}`}>
          <stop offset="0" stopColor={color} stopOpacity={0.75} />
          <stop offset="0.5" stopColor={color} stopOpacity={0.35} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse
        cx={x}
        cy={350}
        rx={165}
        ry={200}
        fill={`url(#halo-${id})`}
        opacity={awake * pulse * (1 - draining)}
      />
      <rect
        x={x - 53}
        y={246}
        width={106}
        height={224}
        rx={16}
        fill="#f4f3fb"
        opacity={0.82}
      />
      <g clipPath={`url(#jar-${id})`}>
        <g style={{ filter: `saturate(${0.12 + awake * 0.88})` }}>
          <g opacity={0.45 + awake * 0.55}>
            <rect x={x - 53} y={top} width={106} height={210} fill={color} />
            <ellipse
              cx={x}
              cy={top + slosh}
              rx={53}
              ry={11}
              fill={color}
              stroke={dark}
              strokeOpacity={0.35}
              strokeWidth={2}
            />
            <ellipse
              cx={x}
              cy={top + slosh}
              rx={50}
              ry={9}
              fill="#fff"
              opacity={0.35}
            />
          </g>
        </g>
        <rect
          x={x - 53}
          y={246}
          width={106}
          height={224}
          fill="url(#cylinder)"
        />
        <rect
          x={x - 36}
          y={284}
          width={13}
          height={118}
          rx={6.5}
          fill="#fff"
          opacity={0.8}
        />
        <circle cx={x - 29.5} cy={420} r={6} fill="#fff" opacity={0.7} />
      </g>
      <rect
        x={x - 53}
        y={246}
        width={106}
        height={224}
        rx={16}
        fill="none"
        stroke="#fff"
        strokeOpacity={0.75}
        strokeWidth={4}
      />
    </g>
  );
};

/** Şeffaf boru: boyanın başı ilerler, akış bitince kuyruğu boşalır. */
const Pipe: React.FC<{
  readonly d: string;
  readonly color: string;
  readonly dark: string;
  readonly start: number;
  readonly stop: number;
}> = ({ d, color, dark, start, stop }) => {
  const frame = useCurrentFrame();
  const head = ease(frame, [start, start + 14], [0, 1]);
  const tail = ease(frame, [stop, stop + 14], [0, 1]);
  const length = head - tail;
  const liquid = {
    d,
    pathLength: 1,
    strokeDasharray: `${length} 2`,
    strokeDashoffset: -tail,
  };

  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke="#6f5fb0" strokeWidth={40} strokeOpacity={0.55} />
      <path d={d} stroke="#ebe7fa" strokeWidth={34} />
      {length > 0.001 ? (
        <>
          <path {...liquid} stroke={dark} strokeWidth={28} />
          <path
            {...liquid}
            stroke={color}
            strokeWidth={20}
            style={{ translate: "-1px -2px" }}
          />
        </>
      ) : null}
      <path
        d={d}
        stroke="#fff"
        strokeWidth={5}
        strokeOpacity={0.75}
        style={{ translate: "-6px -8px" }}
      />
    </g>
  );
};

const Stream: React.FC<{
  readonly x: number;
  readonly color: string;
  readonly dark: string;
  readonly top: number;
  readonly bottom: number;
}> = ({ x, color, dark, top, bottom }) => {
  const frame = useCurrentFrame();
  const wobble = Math.sin(frame / 4 + x) * 1.6;
  const height = Math.max(0, bottom - top);

  return (
    <g>
      <rect
        x={x - 15 - wobble}
        y={top}
        width={30 + wobble * 2}
        height={height}
        rx={13}
        fill={dark}
      />
      <rect
        x={x - 14 - wobble}
        y={top}
        width={23 + wobble * 2}
        height={height}
        rx={11}
        fill={color}
      />
      <rect
        x={x - 8}
        y={top + 4}
        width={5}
        height={Math.max(0, height - 12)}
        rx={2.5}
        fill="#fff"
        opacity={0.6}
      />
    </g>
  );
};

const Tank: React.FC<{ readonly mix: Mix }> = ({ mix }) => {
  const BEATS = useBeats();
  const frame = useCurrentFrame();
  const fill = ease(
    frame,
    [BEATS.mix + 16, BEATS.mix + 82, BEATS.paint + 5, BEATS.celebrate - 20],
    [0, 0.76, 0.76, 0.2],
  );
  const mixed = ease(frame, [BEATS.mix + 42, BEATS.mix + 82], [0, 1]);
  const surface = BOTTOM - (BOTTOM - CEILING) * fill;
  const pouring = ease(
    frame,
    [BEATS.mix + 14, BEATS.mix + 24, BEATS.mix + 78, BEATS.mix + 90],
    [0, 1, 1, 0],
  );
  const calm = 2.5 + pouring * 4;
  const wave = (phase: number) => Math.sin(frame / 8 + phase) * calm;
  const middle = TANK.x + TANK.w / 2;
  const right = TANK.x + TANK.w;

  const streamHead = ease(
    frame,
    [BEATS.mix + 13, BEATS.mix + 21],
    [CEILING, BOTTOM],
  );
  const streamTail = ease(
    frame,
    [BEATS.mix + 78, BEATS.mix + 86],
    [CEILING - 10, BOTTOM],
  );
  const streamBottom = Math.min(streamHead, surface + 12);
  const streaming = streamHead > CEILING && streamTail < streamBottom - 12;

  const swirl = frame / 9;
  const body = `M${TANK.x} ${surface + wave(0)} C ${TANK.x + 115} ${surface + wave(2)} ${TANK.x + 235} ${surface + wave(4)} ${right} ${surface + wave(6)} V${TANK.y + TANK.h} H${TANK.x}Z`;

  return (
    <g>
      <defs>
        <clipPath id="tank">
          <rect x={TANK.x} y={TANK.y} width={TANK.w} height={TANK.h} rx={64} />
        </clipPath>
        <clipPath id="liquid">
          <path d={body} />
        </clipPath>
      </defs>
      <g clipPath="url(#tank)">
        {streaming ? (
          <>
            <Stream
              x={861}
              color={mix.left.color}
              dark={mix.left.dark}
              top={streamTail}
              bottom={streamBottom}
            />
            <Stream
              x={1019}
              color={mix.right.color}
              dark={mix.right.dark}
              top={streamTail}
              bottom={streamBottom}
            />
          </>
        ) : null}
        {fill > 0.005 ? (
          <>
            <g clipPath="url(#liquid)">
              <rect
                x={TANK.x}
                y={TANK.y}
                width={TANK.w}
                height={TANK.h}
                fill={mix.left.color}
              />
              <g filter="url(#soft)" fill={mix.right.color}>
                <path
                  d={`M${middle + wave(0) * 6} ${TANK.y - 40} Q ${middle - 80 + wave(1) * 10} ${BOTTOM - 140} ${middle + wave(2) * 8} ${BOTTOM + 60} H${right + 40} V${TANK.y - 40}Z`}
                />
                {[0, 1, 2].map((i) => (
                  <g key={i}>
                    <circle
                      cx={middle + Math.cos(swirl + i * 2.1) * (60 + i * 32)}
                      cy={BOTTOM - 70 + Math.sin(swirl + i * 2.1) * 42}
                      r={34}
                    />
                    <circle
                      cx={
                        middle +
                        Math.cos(swirl + i * 2.1 + Math.PI) * (60 + i * 32)
                      }
                      cy={
                        BOTTOM - 70 + Math.sin(swirl + i * 2.1 + Math.PI) * 42
                      }
                      r={36}
                      fill={mix.left.color}
                    />
                  </g>
                ))}
              </g>
              <rect
                x={TANK.x}
                y={TANK.y}
                width={TANK.w}
                height={TANK.h}
                fill={mix.result.color}
                opacity={mixed}
              />
              <rect
                x={TANK.x}
                y={surface - 8}
                width={TANK.w}
                height={BOTTOM - surface + 24}
                fill="url(#depth)"
              />
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const rise = ((frame * (0.9 + i * 0.13) + i * 47) % 130) / 130;
                return (
                  <circle
                    key={i}
                    cx={806 + i * 53 + Math.sin(frame / 11 + i) * 6}
                    cy={BOTTOM - rise * (BOTTOM - surface)}
                    r={4 + (i % 3) * 2}
                    fill="#fff"
                    opacity={0.45 * Math.sin(rise * Math.PI) * mixed}
                  />
                );
              })}
            </g>
            <path
              d={`M${TANK.x} ${surface + wave(0)} C ${TANK.x + 115} ${surface + wave(2)} ${TANK.x + 235} ${surface + wave(4)} ${right} ${surface + wave(6)}`}
              fill="none"
              stroke="#fff"
              strokeOpacity={0.6}
              strokeWidth={6}
            />
          </>
        ) : null}
      </g>
    </g>
  );
};

const QuestionMark: React.FC = () => {
  const BEATS = useBeats();
  const frame = useCurrentFrame();
  const visible = ease(
    frame,
    [BEATS.guess, BEATS.guess + 15, BEATS.mix - 12, BEATS.mix],
    [0, 1, 1, 0],
  );

  return (
    <text
      x={940}
      y={768}
      textAnchor="middle"
      fontSize={230}
      fontWeight={800}
      fill="#6a55b5"
      stroke="#fff"
      strokeWidth={14}
      paintOrder="stroke"
      opacity={visible}
      style={{
        scale: String(1 + Math.sin((frame - BEATS.guess) / 14) * 0.035),
        transformOrigin: "940px 692px",
      }}
    >
      ?
    </text>
  );
};

/** Nozuldan havucun omzuna uzanan boya ve sıçrayan küçük damlalar. */
const Spray: React.FC<{ readonly mix: Mix }> = ({ mix }) => {
  const BEATS = useBeats();
  const frame = useCurrentFrame();
  const start = BEATS.paint + 14;
  const head = ease(frame, [start, start + 10], [0, 1]);
  const tail = ease(
    frame,
    [BEATS.celebrate - 34, BEATS.celebrate - 22],
    [0, 1],
  );
  const length = head - tail;
  if (length <= 0.001) {
    return null;
  }
  const [bendX, bendY, hitX, hitY] = mix.spray;
  const d = `M1396 478 Q ${bendX} ${bendY + Math.sin(frame / 4) * 2} ${hitX} ${hitY + Math.sin(frame / 5) * 2}`;
  const line = {
    d,
    pathLength: 1,
    strokeDasharray: `${length} 2`,
    strokeDashoffset: -tail,
    fill: "none",
  };

  return (
    <g>
      <path
        {...line}
        stroke={mix.result.dark}
        strokeWidth={34 + Math.sin(frame / 3) * 2}
      />
      <path
        {...line}
        stroke={mix.result.color}
        strokeWidth={26 + Math.sin(frame / 3) * 2}
        style={{ translate: "0px -2px" }}
      />
      <path
        {...line}
        stroke={mix.result.light}
        strokeWidth={5}
        strokeOpacity={0.9}
        style={{ translate: "2px -9px" }}
      />
      {head === 1 && tail === 0 ? (
        <g>
          <ellipse
            cx={hitX + 2}
            cy={hitY + 4}
            rx={27 + Math.sin(frame / 3) * 3}
            ry={16}
            fill={mix.result.color}
          />
          {[0, 1, 2, 3, 4].map((i) => {
            const t = ((frame + i * 5) % 20) / 20;
            const angle = -2.5 + i * 0.42;
            return (
              <circle
                key={i}
                cx={hitX + Math.cos(angle) * t * 62}
                cy={hitY - 2 + Math.sin(angle) * t * 58 + t * t * 62}
                r={8 * (1 - t * 0.7)}
                fill={mix.result.color}
                opacity={1 - t * t}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

/** Gövde ve ön parçalar 3D görsel; cam, boru ve bütün sıvılar kodla çizilir. */
export const Machine: React.FC<{
  readonly mix: Mix;
  readonly spray?: boolean;
}> = ({ mix, spray = true }) => {
  const BEATS = useBeats();
  const frame = useCurrentFrame();
  // Çalışırken çok hafif titrer.
  const working = ease(
    frame,
    [BEATS.mix, BEATS.mix + 10, BEATS.celebrate - 30, BEATS.celebrate - 15],
    [0, 1, 1, 0],
  );
  const hum = Math.sin(frame * 1.3) * 0.9 * working;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 890,
          width: 640,
          height: 66,
          borderRadius: "50%",
          backgroundColor: "#2c3036",
          filter: "blur(15px)",
          opacity: 0.5,
        }}
      />
      <AbsoluteFill style={{ translate: `0px ${hum}px` }}>
        <Img
          src={staticFile("assets/machine/body.png")}
          style={{ position: "absolute", width: 1920, height: 1080 }}
        />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <Shading />
          <Tank mix={mix} />
          <QuestionMark />
          <Pipe
            d="M770 480 V498 Q770 514 788 514 H843 Q861 514 861 530 V548"
            color={mix.left.color}
            dark={mix.left.dark}
            start={BEATS.mix}
            stop={BEATS.mix + 66}
          />
          <Pipe
            d="M1110 480 V498 Q1110 514 1092 514 H1037 Q1019 514 1019 530 V548"
            color={mix.right.color}
            dark={mix.right.dark}
            start={BEATS.mix}
            stop={BEATS.mix + 66}
          />
          <Pipe
            d="M1248 780 H1282 Q1318 780 1318 744 V514 Q1318 478 1352 478 H1378"
            color={mix.result.color}
            dark={mix.result.dark}
            start={BEATS.paint}
            stop={BEATS.celebrate - 48}
          />
          <Jar
            id="left"
            x={770}
            color={mix.left.color}
            dark={mix.left.dark}
            appearAt={BEATS.question + 4}
          />
          <Jar
            id="right"
            x={1110}
            color={mix.right.color}
            dark={mix.right.dark}
            appearAt={BEATS.question + 28}
          />
          {spray ? <Spray mix={mix} /> : null}
        </svg>
        <Img
          src={staticFile("assets/machine/front.png")}
          style={{ position: "absolute", width: 1920, height: 1080 }}
        />
        {/* Hazne camının parlaması */}
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <g fill="#fff">
            <path
              d="M800 700 V624 Q800 576 850 576"
              fill="none"
              stroke="#fff"
              strokeWidth={14}
              strokeLinecap="round"
              opacity={0.75}
            />
            <circle cx={800} cy={732} r={7} opacity={0.7} />
            <path
              d="M1078 690 V772 Q1078 808 1042 808"
              fill="none"
              stroke="#fff"
              strokeWidth={6}
              strokeLinecap="round"
              opacity={0.4}
            />
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
