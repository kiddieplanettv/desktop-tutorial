import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BeatsProvider } from "../color-machine/beats";
import { Helper } from "../color-machine/Helper";
import { Machine } from "../color-machine/Machine";
import { Pandi } from "../color-machine/Pandi";
import { ease, type Beats, type Mix } from "../color-machine/timing";
import { FinishedPlant } from "./Plant";
import { GOODBYE_LINES, IDLE, MAGIC, toCues } from "./script";
import { Sfx, Voice } from "./Sound";
import { Garden, Group } from "./Stage";

const RAINBOW = [
  "#ef3b36",
  "#ff8a1c",
  "#ffd62e",
  "#4fbf3a",
  "#2b7bf0",
  "#8a35cc",
];

/** Haznedeki boya renkten renge yumuşakça döner. */
const rainbowMix = (frame: number): Mix => {
  const hue = (frame * 2.4) % 360;
  const paint = {
    color: `hsl(${hue} 88% 58%)`,
    dark: `hsl(${hue} 80% 40%)`,
  };
  return {
    left: { color: "#ef3b36", dark: "#b3161d" },
    right: { color: "#2b7bf0", dark: "#1450b4" },
    result: { ...paint, light: "#ffffff" },
    spray: [0, 0, 0, 0],
  };
};

// Nozulun ekrandaki yeri: renk dalgası buradan yayılır.
const ORIGIN = { x: 1127, y: 548 };

const MAGIC_BEATS: Beats = {
  ...IDLE,
  question: 4,
  guess: 40,
  mix: 76,
  paint: 240,
  celebrate: MAGIC.cheer,
  end: 700,
};

/** Birlikte sayılır, makine bütün bahçeye renk verir. */
export const Magic: React.FC = () => {
  const frame = useCurrentFrame();
  const { burst, count, cheer, lines } = MAGIC;
  const radius = ease(frame, [burst, burst + 62], [0, 1750]);
  const plants = (x: number) =>
    ease(
      radius,
      [Math.abs(x - ORIGIN.x), Math.abs(x - ORIGIN.x) + 260],
      [0, 1],
    );
  const number = count.findIndex(
    (at, i) => frame >= at && frame < (count[i + 1] ?? burst + 14),
  );
  const since = number >= 0 ? frame - count[number] : 0;
  const joy = ease(frame, [cheer, cheer + 12], [0, 1]);
  const counting = ease(
    frame,
    [count[0] - 8, count[0] + 4, burst, burst + 10],
    [0, 1, 1, 0],
  );

  return (
    <AbsoluteFill>
      <Garden />
      <AbsoluteFill
        style={{
          clipPath: `circle(${radius}px at ${ORIGIN.x}px ${ORIGIN.y}px)`,
        }}
      >
        <Garden color />
      </AbsoluteFill>
      {radius > 0 && radius < 1750 ? (
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {RAINBOW.map((color, i) => (
            <circle
              key={color}
              cx={ORIGIN.x}
              cy={ORIGIN.y}
              r={Math.max(0, radius - i * 24)}
              fill="none"
              stroke={color}
              strokeWidth={25}
              opacity={0.85}
            />
          ))}
        </svg>
      ) : null}
      <Petals start={cheer - 10} />
      <BeatsProvider value={MAGIC_BEATS}>
        <FinishedPlant kind="carrot" x={1300} ground={925} scale={0.74} />
        <FinishedPlant
          kind="grapes"
          x={1530}
          ground={945}
          scale={0.76}
          leaves={plants(1530)}
        />
        <FinishedPlant
          kind="flower"
          x={1762}
          ground={930}
          scale={0.76}
          leaves={plants(1762)}
        />
        <Group name="Makine" scale={0.85} shift={-60}>
          <Machine mix={rainbowMix(frame)} spray={false} />
        </Group>
        <Group name="Pandi" scale={0.85} shift={-66}>
          <Pandi
            voice={toCues(lines)}
            pose={{
              lookX: ease(
                frame,
                [40, 50, 100, 110, burst, burst + 8, cheer, cheer + 8],
                [-4, 14, 14, -4, -4, 14, 14, -4],
              ),
              lookY: ease(
                frame,
                [burst, burst + 8, cheer, cheer + 8],
                [0, -6, -6, 0],
              ),
              headTilt: counting * Math.sin(frame / 6.7) * 4,
              browLift: 4 + counting * 5 + joy * 8,
              rightArm:
                -ease(frame, [30, 44, 120, 134], [0, 50, 50, 0]) -
                counting * (34 + Math.sin(frame / 6.7) * 14) -
                joy * 60,
              leftArm: joy * 58,
            }}
          />
        </Group>
      </BeatsProvider>
      {number >= 0 ? (
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <text
            x={1240}
            y={300}
            textAnchor="middle"
            fontSize={330}
            fontWeight={800}
            fill={["#ef3b36", "#f2a900", "#2b7bf0"][number]}
            stroke="#fff"
            strokeWidth={26}
            paintOrder="stroke"
            style={{
              scale: String(ease(since, [0, 7, 13], [0.3, 1.12, 1])),
              transformOrigin: "1240px 190px",
            }}
          >
            {number + 1}
          </text>
        </svg>
      ) : null}
      <Voice lines={lines} />
      <Sfx name="glug" at={84} volume={0.35} />
      {count.map((at) => (
        <Sfx key={at} name="pop" at={at} volume={0.5} />
      ))}
      <Sfx name="magic" at={burst - 2} volume={0.6} />
      <Sfx name="tada" at={cheer - 2} volume={0.45} />
    </AbsoluteFill>
  );
};

/** Yavaşça süzülen renkli taç yaprakları. */
const Petals: React.FC<{ readonly start: number }> = ({ start }) => {
  const frame = useCurrentFrame() - start;
  if (frame < 0) {
    return null;
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {[...Array(34).keys()].map((i) => {
        const speed = 2.6 + (i % 5) * 0.55;
        const y = ((frame * speed + i * 173) % 1300) - 110;
        const visible = frame * speed > y + 110 ? 1 : 0;
        const x = ((i * 397) % 1960) - 20 + Math.sin(frame / 24 + i * 1.7) * 46;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={15 + (i % 3) * 3}
            ry={8 + Math.abs(Math.sin(frame / 13 + i)) * 7}
            fill={RAINBOW[i % RAINBOW.length]}
            opacity={0.9 * visible}
            style={{
              rotate: `${frame * 2.2 + i * 50}deg`,
              transformOrigin: `${x}px ${y}px`,
            }}
          />
        );
      })}
    </svg>
  );
};

/** Renkli bahçede veda. */
export const Goodbye: React.FC = () => {
  const frame = useCurrentFrame();
  const wave = ease(frame, [136, 150], [0, 1]);
  const text = ease(frame, [196, 208, 216], [0, 1.08, 1]);

  return (
    <AbsoluteFill>
      <Garden color />
      <Petals start={-200} />
      <BeatsProvider value={IDLE}>
        <Helper
          who="lila"
          x={236}
          ground={930}
          height={520}
          delay={4}
          joyAt={150}
        />
        <FinishedPlant
          kind="flower"
          x={532}
          ground={905}
          scale={0.6}
          leaves={1}
        />
        <FinishedPlant kind="carrot" x={1300} ground={925} scale={0.62} />
        <FinishedPlant
          kind="grapes"
          x={1470}
          ground={905}
          scale={0.6}
          leaves={1}
        />
        <Helper
          who="limon"
          x={1690}
          ground={945}
          height={490}
          delay={9}
          flip
          joyAt={150}
        />
        <Group name="Pandi" scale={0.98} shift={570}>
          <Pandi
            voice={toCues(GOODBYE_LINES)}
            pose={{
              lookX: -4,
              lookY: 0,
              headTilt: 2 + wave * Math.sin(frame / 9) * 4,
              browLift: 5 + wave * 6,
              rightArm: -wave * (62 + Math.sin(frame / 3.6) * 15) - 6,
              leftArm: ease(frame, [30, 44, 110, 126], [0, 26, 26, 4]),
              smile: true,
            }}
          />
        </Group>
      </BeatsProvider>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <text
          x={960}
          y={190}
          textAnchor="middle"
          fontSize={170}
          fontWeight={800}
          fill="#6a55b5"
          stroke="#fff"
          strokeWidth={24}
          paintOrder="stroke"
          style={{ scale: String(text), transformOrigin: "960px 140px" }}
        >
          Hoşça kal!
        </text>
      </svg>
      <AbsoluteFill
        style={{
          backgroundColor: "#ffffff",
          opacity: ease(frame, [360, 389], [0, 1]),
        }}
      />
      <Voice lines={GOODBYE_LINES} />
      <Sfx name="sparkle" at={198} volume={0.4} />
    </AbsoluteFill>
  );
};
