import { AbsoluteFill, Sequence } from "remotion";
import { BeatsProvider } from "../color-machine/beats";
import { Carrot } from "../color-machine/Carrot";
import { Helper } from "../color-machine/Helper";
import { Machine } from "../color-machine/Machine";
import { Pandi } from "../color-machine/Pandi";
import { Question } from "../color-machine/Question";
import {
  GREEN_MIX,
  ORANGE_MIX,
  PINK_MIX,
  PURPLE_MIX,
} from "../color-machine/timing";
import { Plant } from "./Plant";
import { ROUND, toCues, type Line } from "./script";
import { Sfx, Voice } from "./Sound";
import { Garden, Group } from "./Stage";

const ENTER = 14;

// Tek yardımcılı turların düzeni: soldan Pandi, makine, bitki, yardımcı.
const SINGLE = { scale: 0.85, machine: -60, pandi: -66 };
// Onaylanan iki yardımcılı düzen (Lila ve Pamuk).
const DOUBLE = { scale: 0.75, machine: 265, pandi: 280 };

const ROUNDS = {
  orange: {
    mix: ORANGE_MIX,
    layout: SINGLE,
    question: "Bu iki renk karışınca hangi renk oluşur?",
    plant: <Carrot mix={ORANGE_MIX} painting="body" />,
    back: null,
    front: (
      <Helper
        who="piti"
        x={1655}
        ground={952}
        height={560}
        delay={5}
        flip
        enter={{ at: ENTER, from: 520 }}
      />
    ),
  },
  green: {
    mix: GREEN_MIX,
    layout: DOUBLE,
    question: "Mavi ile sarı karışınca hangi renk olur?",
    plant: <Carrot mix={GREEN_MIX} painting="leaves" />,
    back: (
      <Helper
        who="lila"
        x={176}
        ground={912}
        height={452}
        delay={6}
        enter={{ at: ENTER, from: -460 }}
      />
    ),
    front: (
      <Helper
        who="pamuk"
        x={1752}
        ground={950}
        height={410}
        delay={0}
        flip
        enter={{ at: ENTER + 14, from: 420 }}
      />
    ),
  },
  purple: {
    mix: PURPLE_MIX,
    layout: SINGLE,
    question: "Kırmızı ile mavi karışınca hangi renk olur?",
    plant: <Plant kind="grapes" mix={PURPLE_MIX} />,
    back: null,
    front: (
      <Helper
        who="findik"
        x={1668}
        ground={952}
        height={500}
        delay={5}
        flip
        enter={{ at: ENTER, from: 520 }}
      />
    ),
  },
  pink: {
    mix: PINK_MIX,
    layout: SINGLE,
    question: "Kırmızı ile beyaz karışınca hangi renk olur?",
    plant: <Plant kind="flower" mix={PINK_MIX} />,
    back: null,
    front: (
      <Helper
        who="limon"
        x={1672}
        ground={952}
        height={480}
        delay={5}
        flip
        enter={{ at: ENTER, from: 520 }}
      />
    ),
  },
} as const;

/** Bir renk turu; onaylanan sahnelerin düzeni ve vuruşları. */
export const Round: React.FC<{
  readonly id: keyof typeof ROUNDS;
  readonly lines: readonly Line[];
}> = ({ id, lines }) => {
  const { mix, layout, question, plant, back, front } = ROUNDS[id];
  const wait = ROUND.mix - ROUND.question;

  return (
    <BeatsProvider value={ROUND}>
      <AbsoluteFill>
        <Garden />
        {back}
        <Group
          name="Bitki ve makine"
          scale={layout.scale}
          shift={layout.machine}
        >
          {plant}
          <Machine mix={mix} />
        </Group>
        {front}
        <Group name="Pandi" scale={layout.scale} shift={layout.pandi}>
          <Pandi voice={toCues(lines)} />
        </Group>
        <Sequence name="Soru" from={ROUND.question} durationInFrames={wait}>
          <Question duration={wait}>{question}</Question>
        </Sequence>
      </AbsoluteFill>
      <Voice lines={lines} />
      <Sfx name="boing" at={ENTER + 2} volume={0.35} />
      <Sfx name="boing" at={ENTER + 18} volume={0.3} />
      <Sfx name="boing" at={ENTER + 34} volume={0.25} />
      <Sfx name="pop" at={ROUND.question + 6} />
      <Sfx name="pop" at={ROUND.question + 30} />
      <Sfx name="ask" at={ROUND.guess + 2} volume={0.3} />
      <Sfx name="glug" at={ROUND.mix + 8} volume={0.45} />
      <Sfx name="sparkle" at={ROUND.mix + 74} volume={0.4} />
      <Sfx name="paint" at={ROUND.paint + 14} volume={0.35} />
      <Sfx name="tada" at={ROUND.celebrate - 4} volume={0.4} />
    </BeatsProvider>
  );
};
