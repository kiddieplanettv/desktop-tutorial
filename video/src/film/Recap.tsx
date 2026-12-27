import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BeatsProvider } from "../color-machine/beats";
import { Helper, type Who } from "../color-machine/Helper";
import { Pandi } from "../color-machine/Pandi";
import {
  ease,
  GREEN_MIX,
  ORANGE_MIX,
  PINK_MIX,
  PURPLE_MIX,
  type Mix,
} from "../color-machine/timing";
import { FinishedPlant, type Finished } from "./Plant";
import {
  IDLE,
  RECAP_ANSWER,
  RECAP_LINES,
  RECAP_SEGMENT,
  RECAP_START,
  toCues,
} from "./script";
import { Sfx, Voice } from "./Sound";
import { Garden, Group } from "./Stage";

const SEGMENTS: readonly {
  readonly mix: Mix;
  readonly name: string;
  readonly plant: Finished;
  readonly who: Who;
  readonly height: number;
}[] = [
  {
    mix: ORANGE_MIX,
    name: "Turuncu",
    plant: "carrot-body",
    who: "piti",
    height: 540,
  },
  { mix: GREEN_MIX, name: "Yeşil", plant: "carrot", who: "lila", height: 460 },
  {
    mix: PURPLE_MIX,
    name: "Mor",
    plant: "grapes",
    who: "findik",
    height: 490,
  },
  { mix: PINK_MIX, name: "Pembe", plant: "flower", who: "limon", height: 470 },
];

const Blob: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly color: string;
  readonly dark: string;
  readonly phase: number;
}> = ({ x, y, r, color, dark, phase }) => {
  const frame = useCurrentFrame();
  const points = [...Array(48).keys()].map((i) => {
    const a = (i / 48) * Math.PI * 2;
    const k =
      r * (1 + 0.045 * Math.sin(a * 3 + frame / 11 + phase)) +
      r * 0.025 * Math.sin(a * 5 - frame / 14);
    return `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`;
  });
  const d = `M${points.join(" L")}Z`;
  return (
    <g strokeLinejoin="round">
      <path d={d} fill={dark} style={{ translate: "0px 8px" }} />
      <path d={d} fill={color} />
      <ellipse
        cx={x - r * 0.36}
        cy={y - r * 0.42}
        rx={r * 0.24}
        ry={r * 0.14}
        fill="#fff"
        opacity={0.75}
        style={{
          rotate: "-32deg",
          transformOrigin: `${x - r * 0.36}px ${y - r * 0.42}px`,
        }}
      />
    </g>
  );
};

const CX = 895;
const CY = 430;

const Segment: React.FC<(typeof SEGMENTS)[number]> = ({
  mix,
  name,
  plant,
  who,
  height,
}) => {
  const frame = useCurrentFrame();
  const show = ease(frame, [4, 20], [0, 1]);
  const leave = ease(frame, [RECAP_SEGMENT - 12, RECAP_SEGMENT - 1], [1, 0]);
  const merge = ease(frame, [RECAP_ANSWER - 16, RECAP_ANSWER], [0, 1]);
  const answer = ease(
    frame,
    [RECAP_ANSWER - 4, RECAP_ANSWER + 8, RECAP_ANSWER + 16],
    [0, 1.12, 1],
  );
  const ask = ease(
    frame,
    [66, 80, RECAP_ANSWER - 18, RECAP_ANSWER - 8],
    [0, 1, 1, 0],
  );
  const gap = 150 * (1 - merge);

  return (
    <AbsoluteFill style={{ opacity: Math.min(show, leave) }}>
      <div
        style={{
          position: "absolute",
          left: CX - 330,
          top: 230,
          width: 660,
          height: 520,
          borderRadius: 70,
          backgroundColor: "rgba(255, 255, 255, 0.9)",
          boxShadow: "0 14px 36px rgba(60, 50, 110, 0.22)",
        }}
      />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {merge < 1 ? (
          <>
            <Blob
              x={CX - gap}
              y={CY - 30}
              r={100 * show}
              color={mix.left.color}
              dark={mix.left.dark}
              phase={0}
            />
            <Blob
              x={CX + gap}
              y={CY - 30}
              r={100 * show}
              color={mix.right.color}
              dark={mix.right.dark}
              phase={2}
            />
            <text
              x={CX}
              y={CY + 6}
              textAnchor="middle"
              fontSize={110}
              fontWeight={800}
              fill="#6a55b5"
              opacity={1 - merge * 2}
            >
              +
            </text>
          </>
        ) : null}
        {answer > 0 ? (
          <Blob
            x={CX}
            y={CY - 20}
            r={138 * answer}
            color={mix.result.color}
            dark={mix.result.dark}
            phase={1}
          />
        ) : null}
        <text
          x={CX}
          y={708}
          textAnchor="middle"
          fontSize={170}
          fontWeight={800}
          fill="#6a55b5"
          opacity={ask}
          style={{
            scale: String(1 + Math.sin(frame / 14) * 0.04),
            transformOrigin: `${CX}px 650px`,
          }}
        >
          ?
        </text>
        <text
          x={CX}
          y={690}
          textAnchor="middle"
          fontSize={128}
          fontWeight={800}
          fill={mix.result.dark}
          style={{
            scale: String(answer),
            transformOrigin: `${CX}px 650px`,
          }}
        >
          {name}
        </text>
      </svg>
      <FinishedPlant
        kind={plant}
        x={1360}
        ground={945}
        scale={0.76 + 0.05 * Math.max(0, answer)}
        color={ease(frame, [RECAP_ANSWER - 2, RECAP_ANSWER + 12], [0, 1])}
      />
      <Helper
        who={who}
        x={1672}
        ground={952}
        height={height}
        delay={0}
        flip
        joyAt={RECAP_ANSWER + 4}
      />
      <Sfx name="pop" at={6} volume={0.4} />
      <Sfx name="pop" at={14} volume={0.4} />
      <Sfx name="sparkle" at={RECAP_ANSWER - 4} volume={0.4} />
    </AbsoluteFill>
  );
};

/** Hatırlama oyunu: çocuk cevabı söylesin diye her soruda beklenir. */
export const Recap: React.FC = () => {
  const frame = useCurrentFrame();
  const local = (frame - RECAP_START) % RECAP_SEGMENT;
  const active =
    frame >= RECAP_START && frame < RECAP_START + 4 * RECAP_SEGMENT;
  // Soruda resme, beklerken izleyiciye bakar; cevapta kollarını kaldırır.
  const picture = active
    ? ease(local, [0, 10, 66, 76, 156, 166, 196, 206], [0, 1, 1, 0, 0, 1, 1, 0])
    : 0;
  const waiting = active ? ease(local, [70, 84, 156, 166], [0, 1, 1, 0]) : 0;
  const joy = active
    ? ease(local, [RECAP_ANSWER, RECAP_ANSWER + 12, 212, 230], [0, 1, 1, 0])
    : ease(frame, [RECAP_START + 4 * RECAP_SEGMENT, 1010], [0, 1]);
  const start = ease(frame, [14, 26, 58, 70], [0, 1, 1, 0]);

  return (
    <AbsoluteFill>
      <Garden />
      <BeatsProvider value={IDLE}>
        <Group name="Pandi" scale={0.9} shift={-60}>
          <Pandi
            voice={toCues(RECAP_LINES)}
            pose={{
              lookX: -4 + picture * 18,
              lookY: -picture * 5,
              headTilt: waiting * 6 - picture * 3 + joy * 3,
              browLift: waiting * 7 + joy * 11 + start * 8,
              rightArm:
                -picture * (1 - joy) * 42 -
                joy * (60 + Math.sin(frame / 3.6) * 8) -
                start * 55,
              leftArm: joy * (56 + Math.sin(frame / 3.6) * 8),
            }}
          />
        </Group>
        {SEGMENTS.map((segment, i) => (
          <Sequence
            key={segment.name}
            name={`Hatırla: ${segment.name}`}
            from={RECAP_START + i * RECAP_SEGMENT}
            durationInFrames={RECAP_SEGMENT + (i === 3 ? 60 : 0)}
          >
            <Segment {...segment} />
          </Sequence>
        ))}
      </BeatsProvider>
      <Voice lines={RECAP_LINES} />
    </AbsoluteFill>
  );
};
