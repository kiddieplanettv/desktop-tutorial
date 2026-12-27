# Görsel listesi

Dosya yolları `video/public/assets/` klasörüne göredir.
Durum: ✅ hazır · 🔜 planlandı, henüz yapılmadı

## 1. Pandi (✅) – 1254×1254 ortak tuval, hepsi hizalı

Katmanlar referans görselin kendi piksellerinden `tools/split_pandi.py` ile
ayrıldı; yalnızca referansta örtülü kalan yerler çevre dokuyla tamamlandı.
Çizim sırası aşağıdaki gibidir.

| Dosya | Hareket |
| --- | --- |
| `pandi/reference.png` | Özgün tasarım; sahnede kullanılmaz |
| `pandi/torso.png` | Omuzların arkasındaki dolgu |
| `pandi/arm-left.png`, `pandi/arm-right.png` | Omuzdan döner (478,722 ve 812,705) |
| `pandi/body.png` | Göbek ve bacaklar; nefes, zıplama |
| `pandi/head.png` | Boyundan eğilir (660,640) |
| `pandi/mouth-0…8.png` | 240×228, konum (590,440); kapalıdan tam açığa |
| `pandi/mouth-round.png` | Aynı ölçü; o, ö, u, ü sesleri |
| `pandi/eyes-white.png` | Göz akları |
| `pandi/iris-left.png`, `pandi/iris-right.png` | Bakış yönü |
| `pandi/eyelids.png` | Göz kırpma, gülen göz |
| `pandi/brow-left.png`, `pandi/brow-right.png` | Kaş kaldırma |
| `pandi/bowtie.png` | Kırmızı papyon |

Sınırlar: kollar omuzdan tek parça döner (dirsek yok), en çok yaklaşık 65° kalkar.
Yürüme veya arkasını dönme için yeni görseller gerekir.

## 2. Sahne (✅) – Blender ile `tools/render_scene.py`

| Dosya | Boyut | İçerik |
| --- | --- | --- |
| `background/garden.png` | 1920×1080, opak | Renksiz bahçe |
| `background/garden-color.png` | 1920×1080, opak | Aynı bahçenin renklisi (final) |
| `machine/body.png` | 1920×1080, şeffaf | Makine gövdesi, oyuk hazne |
| `machine/front.png` | 1920×1080, şeffaf | Sıvının önündeki çerçeve, kapaklar, nozul |
| `carrot/body-gray.png`, `carrot/body-orange.png` | 800×1560, şeffaf | Aynı havuç, iki renk |
| `carrot/leaves-gray.png` | 800×1560, şeffaf | Gri yapraklar |
| `carrot/leaves-green.png` | 800×1560, şeffaf | Aynı yaprakların yeşili |
| `carrot/pot.png` | 800×1560, şeffaf | Saksı |
| `grapes/plant.png`, `grapes/plant-green.png` | 800×1560, şeffaf | Asma dalı ve saksı; gri ve yeşil |
| `grapes/fruit-gray.png`, `grapes/fruit-purple.png` | 800×1560, şeffaf | Aynı salkım, iki renk |
| `flower/plant.png`, `flower/plant-green.png` | 800×1560, şeffaf | Sap, yaprak, saksı; gri ve yeşil |
| `flower/petals-gray.png`, `flower/petals-pink.png` | 800×1560, şeffaf | Aynı çiçek, iki renk |

Tüp camları, borular, bütün sıvılar, “?”, ışık ve parıltılar kodla çizilir.

## 3. Yardımcılar

Tek parça, şeffaf, 1254×1254: ✅ `helpers/lila.png`, `helpers/pamuk.png`,
`helpers/findik.png`, `helpers/piti.png`, `helpers/limon.png`

### Lila ve Pamuk katmanları (✅) – `tools/split_helpers.py`

`helpers/lila/` ve `helpers/pamuk/` içinde aynı adlarla: `tail`, `body`,
`ear-left`, `ear-right`, `head`, `mouth-0…8`, `eyes-white`, `iris-left`,
`iris-right`, `eyelids`, `brow-left`, `brow-right`. Ağızlar dışında hepsi
1254×1254 ortak tuvaldedir. Bacaklar gövdeyle tek parçadır; yürüyemezler.

### Fındık, Pıtı ve Limon katmanları (✅) – aynı betik

Aynı adlara ek olarak `arm-left` ve `arm-right` (kol veya kanat, omuzdan döner;
sağ kol gövdenin arkasında). Limon'un kulağı yoktur, ağız kareleri gagasını açar.

## 4. Ses – `video/public/audio/`

| Dosya | Kaynak |
| --- | --- |
| `voice/*.mp3` | Pandi'nin replikleri. ElevenLabs, “Zuu – Playful Character – Turkish” sesi, Eleven v4 modeli; `tools/cut_voice.py` keser |
| `music.mp3` | Özgün beste, `tools/make_music.py`; enstrüman örnekleri FluidR3 GM (Frank Wen, MIT lisansı) |
| `sfx/*.mp3` | `tools/make_audio.py` ile sentezlendi; dış kaynak yok |

Lisans: sesler ElevenLabs'in ücretsiz planıyla üretildi. Kanalda yayımlamadan
önce planın ticari kullanım ve kaynak gösterme koşulları kontrol edilmeli.
Kayıtlar değişirse `video/voice/` güncellenip `cut_voice.py` yeniden çalıştırılır.
