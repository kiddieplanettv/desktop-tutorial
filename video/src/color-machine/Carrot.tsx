import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BEATS, COLORS, ease } from "./timing";

// Görsel alanı: tools/render_scene.py içindeki kırpma ile aynı.
const BOX = { left: 1390, top: 190, width: 400, height: 780 };
const TOP = 295; // havuç omzu (kutu içi y)
const SOIL = 662; // toprağa girdiği yer

const Layer: React.FC<{
  readonly name: string;
  readonly style?: React.CSSProperties;
}> = ({ name, style }) => (
  <Img
    src={staticFile(`assets/carrot/${name}.png`)}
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

/** Boyanın alt sınırı: yavaşça inen, birkaç damlası öne geçen dalgalı kenar. */
const paintEdge = (frame: number, edge: number) => {
  const points: string[] = [];
  for (let x = 60; x <= 340; x += 7) {
    const drip =
      Math.max(0, Math.sin(x / 13 + 0.8)) ** 3 * 22 +
      Math.max(0, Math.sin(x / 29 + 2)) ** 2 * 14;
    const y = edge + drip + Math.sin(x / 24 + frame / 13) * 4;
    points.push(`${x} ${y.toFixed(1)}`);
  }
  return points;
};

/**
 * Havucun gövdesi yukarıdan aşağı turuncuya boyanır.
 * Yapraklar gri kalır: mavi + sarı turunda yeşil olacak.
 */
export const Carrot: React.FC = () => {
  const frame = useCurrentFrame();
  const edge = ease(
    frame,
    [BEATS.paint + 26, BEATS.celebrate - 14],
    [TOP - 40, SOIL + 12],
  );
  const points = paintEdge(frame, edge);
  const wet = ease(
    frame,
    [BEATS.paint + 26, BEATS.paint + 40, BEATS.celebrate - 20, BEATS.celebrate],
    [0, 1, 1, 0],
  );
  const pop = ease(
    frame,
    [
      BEATS.celebrate,
      BEATS.celebrate + 10,
      BEATS.celebrate + 18,
      BEATS.celebrate + 26,
    ],
    [0, 1, 0.6, 0.72],
  );
  const glow = ease(frame, [BEATS.celebrate, BEATS.celebrate + 24], [0, 1]);
  const sway = Math.sin(frame / 25) * 0.7 + Math.sin(frame / 6) * glow * 0.8;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 1590 - 480,
          top: 590 - 480,
          width: 960,
          height: 960,
          opacity: glow * 0.95,
          scale: String(0.8 + glow * 0.2),
          background:
            "radial-gradient(circle, #fffbe8 0%, #fff0bd 28%, rgba(255,236,176,0.45) 48%, rgba(255,236,176,0) 70%)",
        }}
      />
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
      <div
        style={{
          position: "absolute",
          ...BOX,
          transformOrigin: "200px 755px",
          scale: String(1 + pop * 0.13),
        }}
      >
        <Layer name="pot" />
        <div
          style={{
            position: "absolute",
            width: BOX.width,
            height: BOX.height,
            transformOrigin: `200px ${SOIL}px`,
            rotate: `${sway}deg`,
          }}
        >
          <Layer name="leaves-gray" />
          <div
            style={{
              position: "absolute",
              width: BOX.width,
              height: BOX.height,
              clipPath: `path("M0 0 H400 V${SOIL - 6} H270 Q200 ${SOIL + 16} 130 ${SOIL - 6} H0Z")`,
            }}
          >
            <Layer name="body-gray" />
            <Layer
              name="body-orange"
              style={{
                filter: "brightness(1.18) saturate(1.3)", // boya rengiyle eşle
                clipPath: `path("M60 0 L${points.join(" L")} L340 0Z")`,
              }}
            />
            {/* Islak boya parıltısı: yalnızca havucun üstünde görünür */}
            <svg
              width={BOX.width}
              height={BOX.height}
              style={{
                position: "absolute",
                opacity: wet,
                maskImage: `url(${staticFile("assets/carrot/body-orange.png")})`,
                maskSize: "100% 100%",
              }}
              fill="none"
              strokeLinejoin="round"
            >
              <path
                d={`M${points.join(" L")}`}
                stroke={COLORS.orangeDark}
                strokeWidth={9}
                strokeOpacity={0.55}
              />
              <path
                d={`M${points.join(" L")}`}
                stroke="#ffd9a3"
                strokeWidth={4}
                strokeOpacity={0.85}
                style={{ translate: "-1px -7px" }}
              />
            </svg>
          </div>
        </div>
      </div>
      <Sparkles />
    </AbsoluteFill>
  );
};

const SPARKLES = [
  [1395, 420, 34, 4],
  [1790, 380, 42, 10],
  [1420, 720, 26, 18],
  [1815, 640, 30, 24],
  [1455, 260, 28, 32],
  [1745, 215, 34, 40],
] as const;

const Sparkles: React.FC = () => {
  const frame = useCurrentFrame() - BEATS.celebrate;
  if (frame < 0) {
    return null;
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {SPARKLES.map(([x, y, size, delay]) => {
        const t = Math.max(0, frame - delay);
        const s = Math.abs(Math.sin((t / 34) * Math.PI)) * size;
        return (
          <path
            key={x}
            d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`}
            fill="#fffdf2"
            stroke="#ffe08a"
            strokeWidth={2}
          />
        );
      })}
    </svg>
  );
};
