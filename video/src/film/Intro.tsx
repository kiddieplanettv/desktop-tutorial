import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { BeatsProvider } from "../color-machine/beats";
import { Machine } from "../color-machine/Machine";
import { Pandi } from "../color-machine/Pandi";
import { ease, ORANGE_MIX } from "../color-machine/timing";
import { FinishedPlant } from "./Plant";
import { IDLE, INTRO, toCues } from "./script";
import { Sfx, Voice } from "./Sound";
import { Garden } from "./Stage";

const RAINBOW = [
  "#ef3b36",
  "#ff8a1c",
  "#f2b400",
  "#4fbf3a",
  "#2b7bf0",
  "#8a35cc",
  "#f268a5",
];

const TitleLine: React.FC<{
  readonly text: string;
  readonly size: number;
  readonly start: number;
}> = ({ text, size, start }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", justifyContent: "center", height: size }}>
      {[...text].map((letter, i) => {
        const at = start + i * 2;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              fontSize: size,
              lineHeight: 1,
              fontWeight: 800,
              color: RAINBOW[i % RAINBOW.length],
              WebkitTextStroke: "18px #ffffff",
              paintOrder: "stroke fill",
              filter: "drop-shadow(0 8px 8px rgba(60, 50, 110, 0.28))",
              scale: String(
                interpolate(frame, [at, at + 14], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(0.34, 1.56, 0.64, 1),
                }),
              ),
              translate: `0px ${Math.sin(frame / 12 + i * 0.7) * 5}px`,
            }}
          >
            {letter}
          </span>
        );
      })}
    </div>
  );
};

/** Açılış: başlık, Pandi'nin selamı, renksiz bahçe ve makinenin gelişi. */
export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { title, machine, jars, lines } = INTRO;
  const beats = { ...IDLE, question: jars };

  const titleOut = ease(frame, [title - 10, title + 4], [1, 0]);
  // Pandi başlıkta ortadadır; sonra sola, makinenin yanına kayar.
  const aside = ease(frame, [machine - 32, machine - 2], [0, 1]);
  const walk = aside > 0 && aside < 1 ? Math.abs(Math.sin(aside * 9.42)) : 0;
  const hello = ease(frame, [136, 148, 200, 214], [0, 1, 1, 0]);
  const sad = ease(frame, [285, 300, 366, 380], [0, 1, 1, 0]);
  const show = ease(frame, [machine + 4, machine + 18, 610, 626], [0, 1, 1, 0]);
  const cheer = ease(frame, [690, 702], [0, 1]);
  const drop = interpolate(frame, [machine, machine + 20], [-1000, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bounce,
  });

  return (
    <AbsoluteFill>
      <Garden />
      <BeatsProvider value={beats}>
        <AbsoluteFill style={{ translate: `0px ${drop}px` }}>
          <Machine mix={ORANGE_MIX} />
        </AbsoluteFill>
        <AbsoluteFill style={{ opacity: 1 }}>
          <FinishedPlant
            kind="carrot-body"
            x={1590}
            ground={945}
            scale={1}
            color={0}
          />
        </AbsoluteFill>
        <AbsoluteFill style={{ translate: `${600 * (1 - aside)}px 0px` }}>
          <Pandi
            voice={toCues(lines)}
            pose={{
              lookX: ease(
                frame,
                [226, 234, 280, 290, 366, 376, machine, machine + 8, 610, 620],
                [0, -14, -14, 14, 14, 0, 0, 14, 14, -2],
              ),
              lookY: ease(
                frame,
                [280, 290, 366, 376, machine, machine + 8, 610, 620],
                [0, 5, 5, 0, 0, -4, -4, 0],
              ),
              headTilt: hello * 5 - sad * 5 - show * 3 + cheer * 4,
              browLift: hello * 8 - sad * 5 + show * 8 + cheer * 10,
              rightArm:
                -hello * (64 + Math.sin(frame / 3.4) * 13) -
                show * 54 -
                cheer * 58,
              leftArm: cheer * 58,
              jump: walk * 46,
            }}
          />
        </AbsoluteFill>
      </BeatsProvider>
      {titleOut > 0 ? (
        <AbsoluteFill
          style={{ opacity: titleOut, top: 18, height: 260, gap: 6 }}
        >
          <TitleLine text="Pandi’nin" size={108} start={14} />
          <TitleLine text="Sihirli Renk Makinesi" size={122} start={30} />
        </AbsoluteFill>
      ) : null}
      <Voice lines={lines} />
      <Sfx name="magic" at={12} volume={0.4} />
      <Sfx name="swish" at={machine - 4} />
      <Sfx name="tada" at={machine + 10} volume={0.4} />
      <Sfx name="pop" at={jars + 6} />
      <Sfx name="pop" at={jars + 30} />
      <Sequence name="Bitiş" from={690} layout="none">
        <Sfx name="sparkle" at={0} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};
