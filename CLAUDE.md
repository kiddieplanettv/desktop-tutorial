# Pandi'nin Sihirli Renk Makinesi

Kiddie TV çocuk kanalı için Türkçe animasyon. Proje aşama aşama geliştiriliyor.
Kullanıcıyla Türkçe konuş; ekrandaki tüm metinler Türkçe olsun.

## Proje kararları

- Hedef: yaklaşık 3 dk 30 sn (≈ 6300 kare), 1920×1080, 16:9, 30 FPS.
- Hedef kitle: 3–5 yaş. Sakin tempo, tek seferde tek odak, kısa cümleler.
- Ana karakter: Pandi; sevimli panda, **kırmızı papyonlu**.
- Konu: Bahçenin kaybolan renkleri boya makinesiyle geri getirilir.
- Pandi ve yardımcı hayvanlar sahnede görünür olmalı.
- Her turda çocuk renk seçmeye veya sonucu tahmin etmeye davet edilir; sorudan
  sonra yaklaşık 3 saniye sakin bekleme bırakılır.
- Görünüm: canlı, yumuşak 3D çizgi film.
- Karakter ve arka plan ayrı şeffaf görsel katmanlar; boya akışı, renk değişimi
  ve makine hareketleri kodla yapılır.
- İlk denemede kamera sabit.
- Müzik ve seslendirme, zamanlama oturduktan sonra eklenir.

## Durum

- Deneme sahnesi hazır: `PandiColorMachineTest` (600 kare).
- Pandi, bahçe ve havuç çizimleri **geçici yer tutucu**. Pandi'nin referans
  görseli kullanıcıdan bekleniyor; gelmeden nihai Pandi tasarlama veya üretme.
- Plan: `storyboard.md`. Görsel ihtiyaçları: `assets-manifest.md`.

## Dosyalar

- `video/` – Remotion projesi. Komutlar bu klasörde çalışır.
- `video/src/color-machine/timing.ts` – vuruş kareleri ve boya renkleri.
  Değişirse `storyboard.md` de güncellenmeli.
- `video/src/color-machine/` – sahne ve katman bileşenleri.
- `video/public/assets/` – üretilen görseller (manifestteki adlarla).
- `karakterler/` – kullanıcının mevcut görselleri. Değiştirme, taşıma, silme.
- `.claude/skills/remotion-*` – resmi Remotion skill'leri (`skills-lock.json`).

## Komutlar (`video/` içinde)

- `npm install` / `npm run dev` (Studio) / `npm run lint` (eslint + tsc)
- `npx remotion render PandiColorMachineTest out/test.mp4`

## Kodlama kuralları

- Remotion kodu yazmadan önce `remotion-best-practices` skill'ini oku.
- Animasyon yalnızca `useCurrentFrame()` ile; CSS `transition`/`animation` yok.
- `transform` yerine `translate`, `scale`, `rotate`.
- Yazı tipi Baloo 2, `public/fonts` içinden yerel yüklenir (SIL OFL).
- Remotion paketlerini `npx remotion add` ile ekle; sürümler aynı kalmalı.
