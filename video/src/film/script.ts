import type { Cue } from "../color-machine/Pandi";
import type { Beats } from "../color-machine/timing";
import voice from "./voice.json";

/**
 * Filmin akışı. Bütün kareler sahnenin kendi başlangıcına göredir (30 FPS).
 * Replik metinleri voice/lines.json, ağız hareketleri voice.json içindedir.
 */
export type LineId = keyof typeof voice;
export type Line = readonly [LineId, number];

export const toCues = (lines: readonly Line[]): readonly Cue[] =>
  lines.map(([id, at]) => ({ at, mouth: voice[id].mouth }));

export const isRecorded = (id: LineId) => !("silent" in voice[id]);

/** Vuruşu olmayan sahneler için: hiçbir tur hareketi başlamaz. */
export const IDLE: Beats = {
  look: 0,
  question: 1e5,
  guess: 2e5,
  mix: 3e5,
  paint: 4e5,
  celebrate: 5e5,
  end: 6e5,
};

export const ROUND: Beats = {
  look: 0,
  question: 222,
  guess: 337, // yaklaşık 3 saniye sakin bekleme
  mix: 432,
  paint: 525,
  celebrate: 678,
  end: 862,
};

const roundLines = (prefix: "o" | "g" | "p" | "k"): readonly Line[] => [
  [`${prefix}1`, 34],
  [`${prefix}2`, ROUND.question + 8],
  [`${prefix}3`, ROUND.mix + 86],
  [`${prefix}4`, ROUND.celebrate + 4],
];

export const INTRO = {
  title: 128,
  machine: 402,
  jars: 515,
  lines: [
    ["i1", 140],
    ["i2", 225],
    ["i3", 380],
    ["i4", 500],
    ["i5", 632],
  ] as readonly Line[],
};

/** Hatırlama oyunu: her renk için soru, bekleme ve cevap. */
export const RECAP_SEGMENT = 232;
export const RECAP_START = 72;
export const RECAP_ANSWER = 172;
export const RECAP_LINES: readonly Line[] = [
  ["r0", 18],
  ...(["r1", "r3", "r5", "r7"] as const).map(
    (id, i) => [id, RECAP_START + i * RECAP_SEGMENT + 10] as const,
  ),
  ...(["r2", "r4", "r6", "r8"] as const).map(
    (id, i) => [id, RECAP_START + i * RECAP_SEGMENT + RECAP_ANSWER] as const,
  ),
  ["r9", RECAP_START + 3 * RECAP_SEGMENT + RECAP_ANSWER + 42],
];

export const MAGIC = {
  count: [170, 212, 254],
  burst: 278,
  cheer: 330,
  lines: [
    ["f1", 26],
    ["n1", 170],
    ["n2", 212],
    ["n3", 254],
    ["f2", 334],
  ] as readonly Line[],
};

export const GOODBYE_LINES: readonly Line[] = [
  ["f3", 34],
  ["f4", 142],
];

const LENGTHS = [
  ["intro", 750, INTRO.lines],
  ["orange", ROUND.end, roundLines("o")],
  ["green", ROUND.end, roundLines("g")],
  ["purple", ROUND.end, roundLines("p")],
  ["pink", ROUND.end, roundLines("k")],
  ["recap", RECAP_START + 4 * RECAP_SEGMENT + 60, RECAP_LINES],
  ["magic", 470, MAGIC.lines],
  ["goodbye", 390, GOODBYE_LINES],
] as const;

export type SceneId = (typeof LENGTHS)[number][0];

export const SCENES = LENGTHS.map(([id, duration, lines], i) => ({
  id,
  duration,
  lines,
  from: LENGTHS.slice(0, i).reduce((sum, [, length]) => sum + length, 0),
}));

export const FILM_LENGTH = SCENES.reduce((sum, s) => sum + s.duration, 0);

/** Müziğin kısılacağı aralıklar (film karesi). */
export const SPEECH = SCENES.flatMap(({ from, lines }) =>
  lines.map(([id, at]) => ({
    start: from + at,
    end: from + at + voice[id].mouth.length,
  })),
);
