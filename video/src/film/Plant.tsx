import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { useBeats } from "../color-machine/beats";
import { BOX, paintEdge, Sparkles } from "../color-machine/Carrot";
import { ease, type Mix } from "../color-machine/timing";

const Layer: React.FC<{
  readonly name: string;
  readonly style?: React.CSSProperties;
}> = ({ name, style }) => (
  <Img
    src={staticFile(`assets/${name}.png`)}
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: BOX.width,
      height: BOX.height,
      ...style,
    }}
  />
);

const KINDS = {
  grapes: {
    plant: "grapes/plant",
    gray: "grapes/fruit-gray",
    color: "grapes/fruit-purple",
    from: 190,
    to: 625,
    center: 590,
    // Meyve/taç, dalın üstündeki bu noktadan hafifçe sallanır
    hang: "200px 200px",
  },
  flower: {
    plant: "flower/plant",
    gray: "flower/petals-gray",
    color: "flower/petals-pink",
    from: 70,
    to: 460,
    center: 470,
    hang: "200px 640px",
  },
} as const;

/** Üzüm veya çiçek: meyvesi yukarıdan aşağı boyanır, dalı gri kalır. */
export const Plant: React.FC<{
  readonly kind: keyof typeof KINDS;
  readonly mix: Mix;
}> = ({ kind, mix }) => {
  const frame = useCurrentFrame();
  const beats = useBeats();
  const spec = KINDS[kind];
  const start = beats.paint + 26;
  const edge = ease(frame, [start, beats.celebrate - 14], [spec.from, spec.to]);
  const points = paintEdge(frame, edge);
  const area = `path("M11 0 L${points.join(" L")} L389 0Z")`;
  const wet = ease(
    frame,
    [start, start + 14, beats.celebrate - 20, beats.celebrate],
    [0, 1, 1, 0],
  );
  const pop = ease(
    frame,
    [
      beats.celebrate,
      beats.celebrate + 10,
      beats.celebrate + 18,
      beats.celebrate + 26,
    ],
    [0, 1, 0.6, 0.72],
  );
  const glow = ease(frame, [beats.celebrate, beats.celebrate + 24], [0, 1]);
  const sway = Math.sin(frame / 25) * 0.8 + Math.sin(frame / 6) * glow * 0.8;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 1590 - 480,
          top: spec.center - 480,
          width: 960,
          height: 960,
          opacity: glow * 0.95,
          scale: String(0.8 + glow * 0.2),
          background:
            "radial-gradient(circle, #fffbe8 0%, #fff0bd 28%, rgba(255,236,176,0.45) 48%, rgba(255,236,176,0) 70%)",
        }}
      />
      <Shadow />
      <div
        style={{
          position: "absolute",
          ...BOX,
          transformOrigin: "200px 755px",
          scale: String(1 + pop * 0.1),
        }}
      >
        <Layer name={spec.plant} />
        <div
          style={{
            position: "absolute",
            width: BOX.width,
            height: BOX.height,
            transformOrigin: spec.hang,
            rotate: `${sway}deg`,
          }}
        >
          <Layer name={spec.gray} />
          <Layer name={spec.color} style={{ clipPath: area }} />
          <svg
            width={BOX.width}
            height={BOX.height}
            style={{
              position: "absolute",
              opacity: wet,
              maskImage: `url(${staticFile(`assets/${spec.color}.png`)})`,
              maskSize: "100% 100%",
            }}
            fill="none"
            strokeLinejoin="round"
          >
            <path
              d={`M${points.join(" L")}`}
              stroke={mix.result.dark}
              strokeWidth={9}
              strokeOpacity={0.55}
            />
            <path
              d={`M${points.join(" L")}`}
              stroke={mix.result.light}
              strokeWidth={4}
              strokeOpacity={0.85}
              style={{ translate: "-1px -7px" }}
            />
          </svg>
        </div>
      </div>
      <Sparkles />
    </AbsoluteFill>
  );
};

const Shadow: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 1475,
      top: 917,
      width: 270,
      height: 48,
      borderRadius: "50%",
      backgroundColor: "#2c3036",
      filter: "blur(11px)",
      opacity: 0.48,
    }}
  />
);

export type Finished = "carrot-body" | "carrot" | "grapes" | "flower";

const CARROT_FILTER = "brightness(1.18) saturate(1.3)";
const SOIL_CLIP = 'path("M0 0 H400 V656 H270 Q200 678 130 656 H0Z")';

/**
 * Boyanmış bitki. x: saksının ortası, ground: zemin çizgisi.
 * color: 0 renksiz → 1 renkli; leaves: 0 gri → 1 yeşil yaprak.
 */
export const FinishedPlant: React.FC<{
  readonly kind: Finished;
  readonly x: number;
  readonly ground: number;
  readonly scale: number;
  readonly color?: number;
  readonly leaves?: number;
}> = ({ kind, x, ground, scale, color = 1, leaves = 0 }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 25 + x) * 0.8;
  const isCarrot = kind === "carrot" || kind === "carrot-body";

  return (
    <div
      style={{
        position: "absolute",
        left: x - 1590,
        top: ground - 945,
        width: 1920,
        height: 1080,
        transformOrigin: "1590px 945px",
        scale: String(scale),
      }}
    >
      <Shadow />
      <div style={{ position: "absolute", ...BOX }}>
        {isCarrot ? (
          <>
            <Layer name="carrot/pot" />
            <div
              style={{
                position: "absolute",
                width: BOX.width,
                height: BOX.height,
                transformOrigin: "200px 662px",
                rotate: `${sway}deg`,
              }}
            >
              <Layer name="carrot/leaves-gray" />
              <Layer
                name="carrot/leaves-green"
                style={{
                  filter: "brightness(1.12) saturate(1.12)",
                  opacity: kind === "carrot" ? color : leaves,
                }}
              />
              <Layer name="carrot/body-gray" style={{ clipPath: SOIL_CLIP }} />
              <Layer
                name="carrot/body-orange"
                style={{
                  clipPath: SOIL_CLIP,
                  filter: CARROT_FILTER,
                  opacity: kind === "carrot" ? 1 : color,
                }}
              />
            </div>
          </>
        ) : (
          <>
            <Layer name={KINDS[kind].plant} />
            <Layer
              name={`${KINDS[kind].plant}-green`}
              style={{ opacity: leaves }}
            />
            <div
              style={{
                position: "absolute",
                width: BOX.width,
                height: BOX.height,
                transformOrigin: KINDS[kind].hang,
                rotate: `${sway}deg`,
              }}
            >
              <Layer name={KINDS[kind].gray} />
              <Layer name={KINDS[kind].color} style={{ opacity: color }} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
