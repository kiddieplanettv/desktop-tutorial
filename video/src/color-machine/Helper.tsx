import { Img, staticFile, useCurrentFrame } from "remotion";
import rigs from "./helper-rigs.json";
import { BEATS, ease } from "./timing";

const SIZE = 1254;
const FEET = 1235; // tuvalde ayakların bastığı yer
const MOUTHS = 9;

type Who = keyof typeof rigs;

type Props = {
  readonly who: Who;
  /** Tuval ortasının ekrandaki yeri */
  readonly x: number;
  /** Ayakların bastığı ekran çizgisi */
  readonly ground: number;
  readonly height: number;
  /** Tepkinin gecikmesi: karakterler aynı anda oynamasın */
  readonly delay: number;
  /** Sola baksın diye aynala */
  readonly flip?: boolean;
};

const Layer: React.FC<{
  readonly who: Who;
  readonly name: string;
  readonly style?: React.CSSProperties;
}> = ({ who, name, style }) => (
  <Img
    src={staticFile(`assets/helpers/${who}/${name}.png`)}
    style={{ position: "absolute", left: 0, top: 0, ...style }}
  />
);

const full: React.CSSProperties = {
  position: "absolute",
  width: SIZE,
  height: SIZE,
};
const origin = ([x, y]: number[]) => `${x}px ${y}px`;

const BLINKS = [24, 118, 214, 312, 398, 476];

/** Yardımcı hayvan. Katmanlar tools/split_helpers.py ile ayrıldı. */
export const Helper: React.FC<Props> = ({
  who,
  x,
  ground,
  height,
  delay,
  flip = false,
}) => {
  const frame = useCurrentFrame() - delay;
  const { question, guess, mix, paint, celebrate } = BEATS;
  const rig = rigs[who];
  const scale = height / FEET;

  // Bakış: yapraklar → tüpler → izleyici → hazne → yapraklar → izleyici
  const looks = [
    question + 2,
    question + 11,
    guess + 6,
    guess + 15,
    mix + 2,
    mix + 11,
    paint + 10,
    paint + 19,
    celebrate,
    celebrate + 8,
  ];
  const lookX = ease(frame, looks, [8, 9, 9, -14, -14, 10, 10, 9, 9, -10]);
  const lookY = ease(frame, looks, [-6, -10, -10, 2, 2, 5, 5, -6, -6, 0]);

  const joy = ease(frame, [celebrate, celebrate + 12], [0, 1]);
  const wonder = ease(
    frame,
    [mix + 42, mix + 56, paint + 30, paint + 50],
    [0, 1, 1, 0],
  );
  const thinking = ease(
    frame,
    [guess + 8, guess + 24, mix - 6, mix + 6],
    [0, 1, 1, 0],
  );
  const headTilt =
    Math.sin((frame + delay * 9) / 30) * 1.1 +
    thinking * 4 -
    wonder * 2.5 +
    Math.sin((frame - celebrate) / 6.5) * 3 * joy;
  const browLift = wonder * 14 + thinking * 7 + joy * 12;
  const mouth = Math.round(
    Math.min(1, 0.05 + wonder * 0.55 + joy) * (MOUTHS - 1),
  );

  const lid = BLINKS.reduce(
    (max, at) =>
      Math.max(max, ease(frame, [at, at + 3, at + 4, at + 8], [0, 1, 1, 0])),
    ease(
      frame,
      [celebrate + 22, celebrate + 26, celebrate + 50, celebrate + 54],
      [0, 1, 1, 0],
    ),
  );

  // Küçük hayvanlar daha alçak ama daha sık zıplar.
  const hop = (start: number, h: number) => {
    const t = (frame - start) / 18;
    return t > 0 && t < 1 ? 4 * t * (1 - t) * h : 0;
  };
  const jump =
    hop(celebrate + 6, 46) + hop(celebrate + 27, 36) + hop(celebrate + 48, 24);
  const breathe = Math.sin((frame + delay * 7) / 15) * 0.006;

  // Kulaklar seyrek seyrek oynar, renk oluşunca ve sevinçte kalkar.
  const flick = Math.max(0, Math.sin((frame + delay * 13) / 31)) ** 12;
  const ear =
    flick * Math.sin(frame / 2) * 5 +
    wonder * 7 +
    joy * (5 + Math.sin(frame / 3) * 5);
  const tail =
    Math.sin(frame / (12 - joy * 8)) * (5 + joy * 5) * (1 - 0.3 * wonder);

  const eyes = [rig.eyes.left, rig.eyes.right];
  const smiling = joy > 0.5;

  return (
    <div
      style={{
        position: "absolute",
        left: x - (SIZE / 2) * scale,
        top: ground - FEET * scale,
        scale: flip ? "-1 1" : "1 1",
        transformOrigin: `${(SIZE / 2) * scale}px 0px`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: SIZE * scale * 0.16,
          top: FEET * scale - 34,
          width: SIZE * scale * 0.58,
          height: 46,
          borderRadius: "50%",
          backgroundColor: "#2c3036",
          filter: "blur(10px)",
          opacity: 0.5 - (jump / 46) * 0.2,
        }}
      />
      <div style={{ ...full, transformOrigin: "0 0", scale: String(scale) }}>
        <div
          style={{
            ...full,
            transformOrigin: `600px ${FEET}px`,
            translate: `0px ${-jump / scale}px`,
            scale: `1 ${1 + breathe}`,
          }}
        >
          <Layer
            who={who}
            name="tail"
            style={{ transformOrigin: origin(rig.tail), rotate: `${tail}deg` }}
          />
          <Layer who={who} name="body" />
          <div
            style={{
              ...full,
              transformOrigin: "660px 600px",
              rotate: `${headTilt}deg`,
            }}
          >
            <Layer
              who={who}
              name="ear-left"
              style={{
                transformOrigin: origin(rig["ear-left"]),
                rotate: `${ear}deg`,
              }}
            />
            <Layer
              who={who}
              name="ear-right"
              style={{
                transformOrigin: origin(rig["ear-right"]),
                rotate: `${-ear}deg`,
              }}
            />
            <Layer who={who} name="head" />
            {[...Array(MOUTHS).keys()].map((id) => (
              <Layer
                key={id}
                who={who}
                name={`mouth-${id}`}
                style={{
                  left: rig.mouth[0],
                  top: rig.mouth[1],
                  opacity: id === mouth ? 1 : 0,
                }}
              />
            ))}
            <Layer who={who} name="eyes-white" />
            <div
              style={{
                ...full,
                clipPath: `path("${eyes.map((eye) => eye.path).join(" ")}")`,
              }}
            >
              {(["left", "right"] as const).map((side) => (
                <Layer
                  key={side}
                  who={who}
                  name={`iris-${side}`}
                  style={{ translate: `${lookX}px ${lookY}px` }}
                />
              ))}
            </div>
            <Lids who={who} closed={lid} smiling={smiling} />
            {(["left", "right"] as const).map((side) => (
              <Layer
                key={side}
                who={who}
                name={`brow-${side}`}
                style={{ translate: `0px ${-browLift}px` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Ten renginde kapak; koyu kirpik çizgisi kapağın kenarıyla iner. */
const Lids: React.FC<{
  readonly who: Who;
  readonly closed: number;
  readonly smiling: boolean;
}> = ({ who, closed, smiling }) => {
  if (closed < 0.02) {
    // Görsel yüklü kalsın, ilk göz kırpmada titremesin.
    return <Layer who={who} name="eyelids" style={{ opacity: 0 }} />;
  }
  const { left, right } = rigs[who].eyes;
  const shapes = [left.box, right.box].map(([x0, y0, x1, y1]) => {
    const h = y1 - y0;
    const inset = (x1 - x0) * 0.09;
    // Kapalı göz aşağı kavisli; gülen göz yukarı kavisli.
    const y = y0 + 8 + h * (0.36 + 0.26 * closed);
    // Yolun başında göz gibi kavisli iner; düz kapak kızgın görünür.
    const bend = h * ((smiling ? -0.34 : 0.3) * closed - 0.72 * (1 - closed));
    const edge = `${x1 - inset} ${y - 8} Q${(x0 + x1) / 2} ${y + bend} ${x0 + inset} ${y + 8}`;
    return {
      line: `M${edge}`,
      area:
        closed > 0.97
          ? `M${x0 - 10} ${y0 - 10} H${x1 + 10} V${y1 + 10} H${x0 - 10}Z`
          : `M${x0 - 10} ${y0 - 10} H${x1 + 10} V${y - 8} L${edge} L${x0 - 10} ${y + 8}Z`,
    };
  });

  return (
    <>
      <Layer
        who={who}
        name="eyelids"
        style={{
          clipPath: `path("${shapes.map((s) => s.area).join(" ")}")`,
        }}
      />
      <svg
        width={SIZE}
        height={SIZE}
        style={{ position: "absolute" }}
        fill="none"
        stroke="#33211f"
        strokeWidth={11}
        strokeLinecap="round"
      >
        {shapes.map((s) => (
          <path key={s.line} d={s.line} />
        ))}
      </svg>
    </>
  );
};
