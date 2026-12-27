import { Easing, interpolate } from "remotion";

/**
 * Sahne vuruşları (kare, 30 FPS). storyboard.md ile aynı tutulmalı.
 * Seslendirme eklendiğinde zamanlama buradan ayarlanır.
 */
export const BEATS = {
  look: 0, // 0 sn: Pandi renksiz havuca bakar
  question: 90, // 3 sn: tüpler belirginleşir, soru sorulur
  guess: 180, // 6 sn: tahmin için sakin bekleme
  mix: 270, // 9 sn: boyalar hazneye akar
  paint: 360, // 12 sn: turuncu boya havucu renklendirir
  celebrate: 510, // 17 sn: Pandi sevinir
  end: 600, // 20 sn
} as const;

export type Beats = { readonly [K in keyof typeof BEATS]: number };

type Paint = { readonly color: string; readonly dark: string };

/** Bir renk turunun boyaları. spray: akışın kıvrıldığı ve çarptığı nokta. */
export type Mix = {
  readonly left: Paint;
  readonly right: Paint;
  readonly result: Paint & { readonly light: string };
  readonly spray: readonly [number, number, number, number];
};

const YELLOW = { color: "#ffd62e", dark: "#eda400" };

export const ORANGE_MIX: Mix = {
  left: { color: "#ef3b36", dark: "#b3161d" },
  right: YELLOW,
  result: { color: "#ff8a1c", dark: "#d95a00", light: "#ffe3bd" },
  spray: [1462, 470, 1503, 528], // havucun omzu
};

export const GREEN_MIX: Mix = {
  left: { color: "#2b7bf0", dark: "#1450b4" },
  right: YELLOW,
  result: { color: "#4fbf3a", dark: "#2b8a22", light: "#dcf7c9" },
  spray: [1462, 322, 1556, 352], // yaprakların üst bölümü
};

const RED = { color: "#ef3b36", dark: "#b3161d" };

export const PURPLE_MIX: Mix = {
  left: RED,
  right: { color: "#2b7bf0", dark: "#1450b4" },
  result: { color: "#8a35cc", dark: "#5c1a99", light: "#ead3fb" },
  spray: [1450, 440, 1502, 478], // salkımın üst sırası
};

export const PINK_MIX: Mix = {
  left: RED,
  right: { color: "#ffffff", dark: "#ccd2e6" },
  result: { color: "#f268a5", dark: "#c93a7c", light: "#ffe0ee" },
  spray: [1440, 400, 1520, 392], // çiçeğin üst yaprakları
};

/** Uçları sabitlenmiş, yumuşak geçişli ara değer. */
export const ease = (frame: number, input: number[], output: number[]) =>
  interpolate(frame, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.42, 0, 0.58, 1),
  });
