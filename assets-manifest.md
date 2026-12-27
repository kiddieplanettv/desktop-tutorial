# Görsel listesi – 20 saniyelik deneme sahnesi

> **PANDİ İÇİN REFERANS GÖRSEL BEKLENİYOR.** Depoda panda görseli yok. Önizlemedeki
> panda geçici bir çizimdir, nihai tasarım değildir.

Durum: ❌ yok · 🟡 kodda geçici çizim var · ✅ hazır

## 0. Önce gereken: Pandi referansı

| Dosya | Boyut | Amaç | Durum |
| --- | --- | --- | --- |
| `pandi/reference.png` | en az 2048×2048 | Tam boy, önden, kırmızı papyonlu, sade fonda. Tüm katmanlar buna göre hazırlanır | ❌ sizden bekleniyor |

## Teknik kurallar

- Klasör: `video/public/assets/`. Dosya yolları bu klasöre göredir.
- Katmanlar: PNG, gerçek şeffaflık (alfa), sRGB. Zemin gölgesi görsele gömülmez.
- Pandi'nin tüm katmanları **aynı 1600×2000 tuvalde ve aynı hizada** verilir;
  üst üste konunca eksiksiz Pandi oluşur.
- Örtüşen yerler (omuz, boyun, göz altı) boş bırakılmaz, arkası da boyanır.
- Işık sol üstten; `karakterler/` klasöründeki yumuşak 3D görünümle uyumlu.

## 1. Pandi katmanları (1600×2000, şeffaf)

| Dosya | Amaç | Durum |
| --- | --- | --- |
| `pandi/body.png` | Gövde ve bacaklar; kol, baş, papyon yok | 🟡 |
| `pandi/bowtie.png` | Kırmızı papyon | 🟡 |
| `pandi/head.png` | Baş ve kulaklar; göz çukurları boş, ağız yok | 🟡 |
| `pandi/arm-left.png` | Sol kol; omuzdan döner | 🟡 |
| `pandi/arm-right.png` | Sağ kol; omuzdan döner, makineyi gösterir | 🟡 |
| `pandi/eyes-white.png` | Göz akları | 🟡 |
| `pandi/pupil-left.png`, `pandi/pupil-right.png` | Bakış yönü için ayrı göz bebekleri | 🟡 |
| `pandi/eyes-closed.png` | Göz kırpma | 🟡 |
| `pandi/eyes-happy.png` | Sevinçte kısılmış gözler | 🟡 |
| `pandi/mouth-smile.png` | Kapalı gülümseme (varsayılan) | 🟡 |
| `pandi/mouth-small.png` | Konuşma: az açık | 🟡 |
| `pandi/mouth-open.png` | Konuşma: “a” | 🟡 |
| `pandi/mouth-round.png` | Konuşma: “o / u” | ❌ |
| `pandi/mouth-joy.png` | Büyük sevinç gülüşü | 🟡 |

## 2. Arka plan

| Dosya | Boyut | Amaç | Durum |
| --- | --- | --- | --- |
| `background/sky.png` | 1920×1080, opak | Renksiz gökyüzü | 🟡 |
| `background/garden-far.png` | 1920×1080, şeffaf | Uzak tepeler, ağaçlar | 🟡 |
| `background/ground.png` | 1920×1080, şeffaf | Çimen zemin | 🟡 |
| `background/foreground.png` | 1920×1080, şeffaf | Alt köşelerde yaprak ve çiçek | ❌ isteğe bağlı |

Bahçe tam gri değil, çok açık ve soluk tonlarda olmalı; ürkütücü görünmemeli.

## 3. Makine

Tüpler, hazne, borular, sıvılar ve “?” kodla çizilir; bunlar için görsel gerekmez.

| Dosya | Boyut | Amaç | Durum |
| --- | --- | --- | --- |
| `machine/body.png` | 1400×1400, şeffaf | Makine gövdesi; hazne penceresi boş, içinde sıvı yok | 🟡 |
| `machine/glass-overlay.png` | 1400×1400, şeffaf | Cam parlaması; sıvının üstüne gelir, `body.png` ile hizalı | 🟡 |

## 4. Havuç (900×1600, şeffaf, dosyalar birbirine hizalı)

| Dosya | Amaç | Durum |
| --- | --- | --- |
| `carrot/body-gray.png` | Renksiz havuç gövdesi | 🟡 |
| `carrot/body-orange.png` | Aynı gövdenin turuncusu; kod yukarıdan aşağı açar | 🟡 |
| `carrot/leaves-gray.png` | Renksiz yapraklar | 🟡 |
| `carrot/pot.png` | Saksı | 🟡 |

## 5. Yardımcı hayvanlar (seçim bekliyor)

`karakterler/` klasöründeki üç çiftlik hayvanı aday. Hepsi 1254×1254 ve arka planı
görsele gömülü; doğrudan kullanılamaz. Özgün dosyalar değiştirilmeyecek.

| Dosya | Boyut | Kaynak | Durum |
| --- | --- | --- | --- |
| `helpers/cow.png` | 1254×1254, şeffaf | `Neşeli Mor Benekli İnek.png` | ❌ fon ayrılmalı |
| `helpers/lamb.png` | 1254×1254, şeffaf | `Neşeli Çiftlikte Dans Eden Kuzu.png` | ❌ fon ayrılmalı |
| `helpers/monkey.png` | 1254×1254, şeffaf | `Neşeli Çiftlikte Zıplayan Maymun.png` | ❌ fon ayrılmalı |

Göz ve ağız hareketi istenirse bu hayvanlar da Pandi gibi katmanlara ayrılmalı.

## 6. Ses (sonraki aşama)

Müzik, seslendirme ve efektler zamanlama onaylandıktan sonra listelenecek.
