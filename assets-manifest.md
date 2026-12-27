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
| `machine/body.png` | 1920×1080, şeffaf | Makine gövdesi, oyuk hazne |
| `machine/front.png` | 1920×1080, şeffaf | Sıvının önündeki çerçeve, kapaklar, nozul |
| `carrot/body-gray.png`, `carrot/body-orange.png` | 800×1560, şeffaf | Aynı havuç, iki renk |
| `carrot/leaves-gray.png` | 800×1560, şeffaf | Gri yapraklar |
| `carrot/pot.png` | 800×1560, şeffaf | Saksı |

Tüp camları, borular, bütün sıvılar, “?”, ışık ve parıltılar kodla çizilir.

## 3. Yardımcılar – tek parça görseller hazır, katmanlar planlandı

Tek parça, şeffaf, 1254×1254: ✅ `helpers/lila.png`, `helpers/pamuk.png`,
`helpers/findik.png`, `helpers/piti.png`, `helpers/limon.png`

| Karakter | Ayrılacak katmanlar (🔜) | Not |
| --- | --- | --- |
| Hepsi | baş, göz akı, 2 iris, göz kapağı, 2 kaş, ağız dizisi | Pandi'yle aynı yöntem |
| Lila (inek) | + 2 kulak, kuyruk, gövde | Dört ayak üstünde; kol hareketi yok |
| Pamuk (kuzu) | + 2 kulak, kuyruk, gövde | Dört ayak üstünde; kol hareketi yok |
| Fındık (maymun) | + 2 kol, kuyruk, gövde | Pandi gibi işaret edebilir |
| Pıtı (tavşan) | + 2 kol, 2 kulak, gövde | Kulaklar tepkide oynar |
| Limon (ördek) | + 2 kanat, gaganın alt parçası, gövde | Ağız yerine gaga açılır |

## 4. Mavi + sarı turu (🔜)

| Dosya | Boyut | İçerik |
| --- | --- | --- |
| `carrot/leaves-green.png` | 800×1560, şeffaf | Gri yapraklarla aynı modelin yeşili |

## 5. Ses (🔜)

Pandi'nin sesi, müzik ve efektler zamanlama onaylandıktan sonra eklenecek. Ağız
hareketi şu an cümlenin hecelerine göre; gerçek kayda göre yeniden ayarlanacak.
