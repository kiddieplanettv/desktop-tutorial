import { Img, staticFile, useCurrentFrame } from "remotion";
import type { Syllable } from "./speech";
import { useBeats } from "./beats";
import { ease, type Beats } from "./timing";

/** Katmanların ortak tuvali: 1254×1254. Koordinatlar bu tuvale göredir. */
const SIZE = 1254;
const SCALE = 0.56;
const LEFT_EYE =
  "M543.5 315.5 C582 315.5 613.5 347 613.5 386.5 C613.5 426 582 457.5 543.5 457.5 C505 457.5 473.5 426 473.5 386.5 C473.5 347 505 315.5 543.5 315.5Z";
const RIGHT_EYE =
  "M738 318 C742 288 765 265 788 266 C824 268 859 315 858 352 C857 384 832 403 800 403 C768 400 735 358 738 318Z";

const MOUTHS = 9; // mouth-0 kapalı … mouth-8 tam açık

const FRAMES_PER_SYLLABLE = 5;

/** Bir replik: film/voice.json içindeki ağız açıklıkları; -1 yuvarlak ağız. */
export type Cue = { readonly at: number; readonly mouth: readonly number[] };

/** Sahnenin, vuruşlardan gelen duruşun üzerine yazdığı değerler. */
export type Pose = {
  readonly lookX: number;
  readonly lookY: number;
  readonly headTilt: number;
  readonly browLift: number;
  readonly leftArm: number;
  readonly rightArm: number;
  readonly jump: number;
  readonly smile: boolean;
};

const getMouth = (
  frame: number,
  BEATS: Beats,
  speech: readonly Syllable[],
  voice: readonly Cue[],
) => {
  const cue = voice.find((v) => frame >= v.at && frame < v.at + v.mouth.length);
  if (cue) {
    const open = cue.mouth[frame - cue.at];
    return open < 0 ? "round" : String(Math.round(open * 0.85 * (MOUTHS - 1)));
  }
  const time = (frame - BEATS.question - 12) / FRAMES_PER_SYLLABLE;
  const syllable = speech[Math.floor(time)];
  if (time >= 0 && syllable) {
    const [openness, round] = syllable;
    const shape = Math.sin((time % 1) * Math.PI);
    if (round && shape > 0.6) {
      return "round";
    }
    return String(Math.round((0.08 + openness * shape) * (MOUTHS - 1)));
  }
  const openness = ease(
    frame,
    [
      BEATS.guess, // bekleme: yumuşak gülümseme
      BEATS.guess + 10,
      BEATS.mix + 40, // renkler karışırken hayret
      BEATS.mix + 55,
      BEATS.paint + 20,
      BEATS.paint + 40,
      BEATS.celebrate - 30,
      BEATS.celebrate + 6,
    ],
    [0, 0.12, 0.12, 0.6, 0.6, 0.3, 0.3, 1],
  );
  return String(Math.round(openness * (MOUTHS - 1)));
};

const BLINKS = [38, 100, 196, 250, 338, 405, 470];
const LATER_BLINKS = [548, 612, 760, 850, 930, 1010]; // 20 saniyeden uzun sahneler

/** 0 = açık, 1 = kapalı */
const getLid = (frame: number, BEATS: Beats) => {
  const happy = ease(
    frame,
    [
      BEATS.celebrate + 16,
      BEATS.celebrate + 20,
      BEATS.celebrate + 46,
      BEATS.celebrate + 50,
    ],
    [0, 1, 1, 0],
  );
  return [...BLINKS, ...(BEATS.end > 600 ? LATER_BLINKS : [])].reduce(
    (max, at) =>
      Math.max(max, ease(frame, [at, at + 3, at + 4, at + 8], [0, 1, 1, 0])),
    happy,
  );
};

const Layer: React.FC<{
  readonly name: string;
  readonly style?: React.CSSProperties;
}> = ({ name, style }) => (
  <Img
    src={staticFile(`assets/pandi/${name}.png`)}
    style={{ position: "absolute", left: 0, top: 0, ...style }}
  />
);

/** Kapak: göz şeklinin, kavisli bir çizginin üstünde kalan kısmı. */
const lidPath = (
  box: { x0: number; x1: number; y0: number; y1: number; slope: number },
  closed: number,
) => {
  const y = box.y0 - 14 + (box.y1 - box.y0 + 34) * closed;
  const bulge = 26 * (1 - closed);
  return `M${box.x0 - 20} ${box.y0 - 40} H${box.x1 + 20} V${y - box.slope} Q${(box.x0 + box.x1) / 2} ${y - bulge} ${box.x0 - 20} ${y + box.slope}Z`;
};

/** Pandi. Tüm katmanlar referans görselden ayrıldı (tools/split_pandi.py). */
export const Pandi: React.FC<{
  readonly speech?: readonly Syllable[];
  readonly voice?: readonly Cue[];
  readonly pose?: Partial<Pose>;
}> = ({ speech = [], voice = [], pose = {} }) => {
  const frame = useCurrentFrame();
  const beats = useBeats();
  const { question, guess, mix, paint, celebrate } = beats;

  // Bakış: havuç → tüpler → izleyici → hazne → havuç → izleyici
  const looks = [
    question,
    question + 8,
    guess,
    guess + 8,
    mix,
    mix + 8,
    paint + 8,
    paint + 16,
    celebrate,
    celebrate + 8,
  ];
  const lookX =
    pose.lookX ?? ease(frame, looks, [14, 13, 13, -7, -7, 13, 13, 15, 15, -4]);
  const lookY =
    pose.lookY ?? ease(frame, looks, [3, -13, -13, 1, 1, 9, 9, 2, 2, 0]);

  // Baş, gözlerden biraz sonra döner.
  const turns = looks.map((at, i) => at + (i % 2 === 0 ? 3 : 10));
  const cheer = ease(frame, [celebrate, celebrate + 12], [0, 1]);
  const smiling = pose.smile ?? cheer > 0.5;
  const headTilt =
    (pose.headTilt ?? ease(frame, turns, [3, -4, -4, 5, 5, 2, 2, 3, 3, 0])) +
    Math.sin(frame / 34) * 0.8 +
    Math.sin((frame - celebrate) / 7) * 2.6 * cheer;
  const browLift =
    (pose.browLift ??
      ease(
        frame,
        [
          question + 5,
          question + 15,
          guess,
          guess + 10,
          mix,
          mix + 10,
          mix + 40,
          mix + 52,
          paint + 20,
          paint + 40,
          celebrate,
          celebrate + 8,
        ],
        [0, 9, 9, 6, 6, 0, 0, 12, 12, 2, 2, 11],
      )) + Math.sin(frame / 21);

  // Zıplama: çömel → sıçra → yere basınca hafif basıl. İki tam sıçrayış.
  const hop = (start: number, height: number) => {
    const t = (frame - start) / 24;
    return t > 0 && t < 1 ? 4 * t * (1 - t) * height : 0;
  };
  const jump =
    pose.jump ??
    hop(celebrate + 8, 88) + hop(celebrate + 36, 62) + hop(celebrate + 64, 34);
  const squash = ease(
    frame,
    [
      celebrate,
      celebrate + 6,
      celebrate + 10,
      celebrate + 30,
      celebrate + 34,
      celebrate + 39,
      celebrate + 58,
      celebrate + 62,
      celebrate + 67,
      celebrate + 86,
    ],
    [0, 1, -0.6, 0, 0.8, -0.4, 0, 0.6, -0.2, 0],
  );
  const breathe = Math.sin(frame / 15) * 0.006;

  const wave = Math.sin((frame - celebrate) / 3.6) * 9 * cheer;
  const idle = Math.sin(frame / 22) * 1.6;
  const rightArm =
    (pose.rightArm ??
      ease(
        frame,
        [
          question + 4,
          question + 18,
          guess,
          guess + 16,
          mix,
          mix + 14,
          mix + 40,
          mix + 54,
          paint + 20,
          paint + 40,
          celebrate + 4,
          celebrate + 14,
        ],
        [0, -56, -56, -14, -14, -6, -6, -24, -24, -4, -4, -62],
      )) +
    wave +
    idle;
  const leftArm =
    (pose.leftArm ??
      ease(
        frame,
        [
          mix + 40,
          mix + 54,
          paint + 20,
          paint + 40,
          celebrate + 4,
          celebrate + 14,
        ],
        [0, 24, 24, 4, 4, 60],
      )) -
    wave -
    idle;

  const mouth = getMouth(frame, beats, speech, voice);
  const lid = getLid(frame, beats);
  const airborne = jump / 88;

  return (
    <div style={{ position: "absolute", left: 2, top: 256 }}>
      <div
        style={{
          position: "absolute",
          left: 175,
          top: 652,
          width: 380,
          height: 62,
          borderRadius: "50%",
          backgroundColor: "#2c3036",
          filter: "blur(13px)",
          opacity: 0.5 - airborne * 0.25,
          scale: String(1 - airborne * 0.22),
        }}
      />
      <div
        style={{
          position: "absolute",
          width: SIZE,
          height: SIZE,
          transformOrigin: "0 0",
          scale: String(SCALE),
        }}
      >
        <div
          style={{
            position: "absolute",
            width: SIZE,
            height: SIZE,
            transformOrigin: "630px 1225px",
            translate: `0px ${-jump / SCALE}px`,
            scale: `${1 + squash * 0.035} ${1 - squash * 0.05 + breathe}`,
          }}
        >
          <Layer name="torso" />
          <Layer
            name="arm-left"
            style={{ transformOrigin: "478px 722px", rotate: `${leftArm}deg` }}
          />
          <Layer
            name="arm-right"
            style={{ transformOrigin: "812px 705px", rotate: `${rightArm}deg` }}
          />
          <Layer name="body" />
          <div
            style={{
              position: "absolute",
              width: SIZE,
              height: SIZE,
              transformOrigin: "660px 640px",
              rotate: `${headTilt}deg`,
            }}
          >
            <Layer name="head" />
            {[...Array(MOUTHS).keys(), "round"].map((id) => (
              // Hepsi yüklü durur, yalnızca biri görünür: titreme olmaz.
              <Layer
                key={id}
                name={`mouth-${id}`}
                style={{
                  left: 590,
                  top: 440,
                  opacity: String(id) === mouth ? 1 : 0,
                }}
              />
            ))}
            <Layer name="eyes-white" />
            <div
              style={{
                position: "absolute",
                width: SIZE,
                height: SIZE,
                clipPath: `path("${LEFT_EYE} ${RIGHT_EYE}")`,
              }}
            >
              <Layer
                name="iris-left"
                style={{ translate: `${lookX}px ${lookY}px` }}
              />
              <Layer
                name="iris-right"
                style={{ translate: `${lookX + 4}px ${lookY}px` }}
              />
            </div>
            <Layer
              name="eyelids"
              style={{
                opacity: lid > 0.02 ? 1 : 0,
                clipPath: `path("${lidPath({ x0: 473, x1: 614, y0: 316, y1: 458, slope: 14 }, lid)} ${lidPath({ x0: 736, x1: 859, y0: 266, y1: 404, slope: 10 }, lid)}")`,
              }}
            />
            <svg
              width={SIZE}
              height={SIZE}
              style={{
                position: "absolute",
                opacity: ease(lid, [0.85, 1], [0, 1]),
              }}
              fill="none"
              stroke="#cfc6c4"
              strokeWidth={9}
              strokeLinecap="round"
            >
              <path
                d={
                  smiling
                    ? "M492 414 Q536 344 598 392"
                    : "M490 398 Q548 446 602 382"
                }
              />
              <path
                d={
                  smiling
                    ? "M752 362 Q786 296 846 344"
                    : "M752 352 Q806 394 848 330"
                }
              />
            </svg>
            <Layer
              name="brow-left"
              style={{ translate: `0px ${-browLift}px` }}
            />
            <Layer
              name="brow-right"
              style={{ translate: `0px ${-browLift}px` }}
            />
          </div>
          <Layer
            name="bowtie"
            style={{
              transformOrigin: "690px 685px",
              rotate: `${headTilt * 0.45}deg`,
            }}
          />
        </div>
      </div>
    </div>
  );
};
