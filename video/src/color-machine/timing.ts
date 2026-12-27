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

export const COLORS = {
  red: "#ef3b36",
  yellow: "#ffd62e",
  orange: "#ff8a1c",
  redDark: "#b3161d",
  yellowDark: "#eda400",
  orangeDark: "#d95a00",
} as const;

/** Uçları sabitlenmiş, yumuşak geçişli ara değer. */
export const ease = (frame: number, input: number[], output: number[]) =>
  interpolate(frame, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.42, 0, 0.58, 1),
  });
