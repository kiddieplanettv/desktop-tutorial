/**
 * Soru cümlelerinin heceleri: [ağız açıklığı 0–1, yuvarlak ağız mı].
 * Seslendirme gelince gerçek ses zamanlamasıyla değiştirilecek.
 */
export type Syllable = readonly [number, boolean];

// Bu i-ki renk ka-rı-şın-ca han-gi renk o-lu-şur?
export const ORANGE_QUESTION: readonly Syllable[] = [
  [0.4, true],
  [0.3, false],
  [0.35, false],
  [0.5, false],
  [0.75, false],
  [0.35, false],
  [0.35, false],
  [0.75, false],
  [0.75, false],
  [0.3, false],
  [0.5, false],
  [0.6, true],
  [0.4, true],
  [0.4, true],
];

// Ma-vi i-le sa-rı ka-rı-şın-ca han-gi renk o-lur?
export const GREEN_QUESTION: readonly Syllable[] = [
  [0.75, false],
  [0.3, false],
  [0.3, false],
  [0.45, false],
  [0.75, false],
  [0.35, false],
  [0.75, false],
  [0.35, false],
  [0.35, false],
  [0.75, false],
  [0.75, false],
  [0.3, false],
  [0.5, false],
  [0.6, true],
  [0.4, true],
];
