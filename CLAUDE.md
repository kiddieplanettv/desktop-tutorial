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
- Yalnızca Pandi konuşur. Müzik filme göre kodla bestelenir (kullanıcı
  bunu Suno yerine seçti), efektler sentezlenir; konuşurken müzik kısılır.

## Karakterler (kullanıcının verdiği set esastır)

- **Pandi** – ana karakter. Kırmızı papyonu, yüzü ve vücut oranları korunur.
- **Ana yardımcılar:** Lila (mor benekli inek), Pamuk (kuzu), Fındık (maymun).
- **Çeşitlilik için:** Pıtı (tavşan), Limon (ördek).
- Hepsi aynı anda gösterilmez; her renk turunda Pandi'ye **bir veya iki** yardımcı
  eşlik eder. İlk 20 saniyelik denemede yalnızca Pandi vardır.
- Yeni üretilen her görsel bu setin yumuşak, kürklü 3D tarzıyla uyumlu olmalı.
- `reference.png` ve `helpers/*.png` özgün tasarımlardır; üzerlerine yazma.

## Renk kuralları

- Havucun yaprakları gri başlar. Kırmızı + sarı turunda **yalnızca gövde** turuncu
  olur; yapraklar mavi + sarı turunda yeşile döner. Aynı havuç iki turda kullanılır.

## Durum

- `PandiColorMachineTest` ve `PandiColorMachineGreen` (600'er kare): kullanıcı
  **onayladı**. Görünümlerini değiştirme.
- Kullanıcı kalan adımların bu düzene göre, **ara onay istemeden** bitirilmesini
  istedi. `PandiFilm` (tam film, yaklaşık 3 dk 24 sn, sesli) bu isteğin sonucudur.
- Turlar: turuncu (Pıtı) → yeşil (Lila, Pamuk) → mor (Fındık) → pembe (Limon) →
  hatırlama oyunu → bahçenin renklenmesi → veda. Pembe turu süreyi tamamlamak
  için eklendi.

## Dosyalar

- `video/` – Remotion projesi. Komutlar bu klasörde çalışır.
- `video/src/color-machine/timing.ts` – vuruş kareleri ve boya renkleri.
  Değişirse `storyboard.md` de güncellenmeli.
- `video/src/color-machine/` – sahne ve katman bileşenleri.
- `video/src/film/` – tam film. Akış, süreler ve replik kareleri `script.ts` içinde;
  değişirse `storyboard.md` de güncellenmeli.
- `video/voice/` – seslendirme kayıtları ve `lines.json` (metin, kesim saniyeleri).
- `video/tools/cut_voice.py` – kayıtları repliklere keser, ağız hareketini
  `src/film/voice.json` dosyasına yazar (elle düzenleme).
- `video/tools/make_music.py` – müziği sahne karelerine göre besteler (`fluidsynth`,
  `fluid-soundfont-gm`, `mido` ister). `script.ts` kareleri değişirse burayı da güncelle.
- `video/tools/make_audio.py` – ses efektlerini üretir.
- `video/public/assets/` – üretilen görseller (manifestteki adlarla).
- `video/tools/split_pandi.py` – Pandi referansını hareketli katmanlara ayırır.
- `video/tools/split_helpers.py` – yardımcıları katmanlara ayırır; ölçüler `RIGS`
  içinde. `helper-rigs.json` bu betiğin çıktısıdır, elle düzenleme.
- `video/tools/render_scene.py` – bahçe, makine ve havucu Blender (`bpy`) ile üretir.
  Katman PNG'lerini elle düzenleme; betiği değiştirip yeniden çalıştır.
- `karakterler/` – kullanıcının mevcut görselleri. Değiştirme, taşıma, silme.
- `.claude/skills/remotion-*` – resmi Remotion skill'leri (`skills-lock.json`).

## Komutlar (`video/` içinde)

- `npm install` / `npm run dev` (Studio) / `npm run lint` (eslint + tsc)
- `npx remotion render PandiFilm out/PandiFilm.mp4` (tam film). Teslimde ses
  ffmpeg ile +3,5 dB yükseltilip sınırlandı (yaklaşık -16 LUFS).
- `npx remotion render PandiColorMachineTest out/test.mp4`

## Kodlama kuralları

- Remotion kodu yazmadan önce `remotion-best-practices` skill'ini oku.
- Animasyon yalnızca `useCurrentFrame()` ile; CSS `transition`/`animation` yok.
- `transform` yerine `translate`, `scale`, `rotate`.
- Yazı tipi Baloo 2, `public/fonts` içinden yerel yüklenir (SIL OFL).
- Remotion paketlerini `npx remotion add` ile ekle; sürümler aynı kalmalı.
