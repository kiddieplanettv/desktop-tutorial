import { Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ease } from "../color-machine/timing";

export const Garden: React.FC<{ readonly color?: boolean }> = ({
  color = false,
}) => (
  <Img
    src={staticFile(
      `assets/background/${color ? "garden-color" : "garden"}.png`,
    )}
    style={{ position: "absolute", width: 1920, height: 1080 }}
  />
);

/** Zemin çizgisi (y=945) sabit kalarak küçülen sahne grubu. */
export const Group: React.FC<{
  readonly name: string;
  readonly scale: number;
  readonly shift: number;
  readonly children: React.ReactNode;
}> = ({ name, scale, shift, children }) => (
  <Sequence
    name={name}
    style={{
      transformOrigin: "0px 945px",
      scale: String(scale),
      translate: `${shift}px 0px`,
    }}
  >
    {children}
  </Sequence>
);

export const CURTAIN = 34;

/** Sahne geçişi: ekrandan aşağı akan lila boya. Kesme tam ortasında olur. */
export const PaintCurtain: React.FC = () => {
  const frame = useCurrentFrame();
  const half = CURTAIN / 2;
  const front = ease(frame, [0, half - 1], [-160, 1240]);
  const back = ease(frame, [half + 1, CURTAIN], [-160, 1240]);
  const wave = (y: number, reverse: boolean) => {
    const points: string[] = [];
    for (let x = -48; x <= 1968; x += 24) {
      const drip = Math.max(0, Math.sin(x / 74 + (reverse ? 2 : 0))) ** 2 * 90;
      points.push(`${x} ${(y + drip + Math.sin(x / 170) * 24).toFixed(1)}`);
    }
    return (reverse ? points.reverse() : points).join(" L");
  };

  return (
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <path
        d={`M${wave(back, false)} L${wave(front, true)}Z`}
        fill="#a592dc"
        stroke="#d9cff5"
        strokeWidth={14}
        strokeLinejoin="round"
      />
    </svg>
  );
};
