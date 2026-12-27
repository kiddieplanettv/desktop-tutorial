# Storyboard – 20 saniyelik deneme sahnesi

Kompozisyon: `PandiColorMachineTest` · 1920×1080 · 30 FPS · 600 kare
Renk turu: **kırmızı + sarı = turuncu** (havuç) · Kamera: sabit · Ses: henüz yok

## Sahne düzeni

| Bölge | Yaklaşık alan (px) | İçerik |
| --- | --- | --- |
| Üst orta | x 155–1765, y 48–175 | Soru metni (yalnızca 3–9 sn) |
| Sol | x 125–590, y 265–945 | Pandi (el uzatınca x 620'ye kadar) |
| Orta | x 650–1410, y 185–930 | Makine; üstte iki tüp, ortada şeffaf hazne |
| Sağ | x 1450–1735, y 290–945 | Havuç ve saksısı |

Bahçe renksizdir. Renkli olan öğeler: boyalar, Pandi'nin papyonu ve boyanan havuç.
Makine açık lila; boya renkleriyle yarışmaz.

## Vuruşlar

| Süre | Kare | Görüntü | Pandi | Kodla yapılan hareket |
| --- | --- | --- | --- | --- |
| 0–3 sn | 0–89 | Renksiz havuç, soluk tüpler | Havuca bakar, göz kırpar | Nefes alma, göz kırpma, hafif salınım |
| 3–6 sn | 90–179 | Önce kırmızı, sonra sarı tüp belirginleşir; soru görünür | Tüplere bakar, eliyle makineyi gösterir, heceleri ağzıyla söyler | Tüplerde büyüme ve ışıma, metin girişi |
| 6–9 sn | 180–269 | Boş haznede “?”; başka yeni öğe yok | İzleyiciye bakar, başını eğer, bekler | “?” çok yavaş nefes alır |
| 9–12 sn | 270–359 | Boyalar borulardan hazneye akar, karışıp turuncu olur | Hazneyi izler; renk değişince kaşları kalkar, hayret eder | Tüpler boşalır, hazne dolar, renkler karışır |
| 12–17 sn | 360–509 | Turuncu boya havucu yukarıdan aşağı yavaşça boyar | Havucu izler | Hazne boşalır, boya sınırı aşağı iner |
| 17–20 sn | 510–599 | Turuncu havuç büyür, arkasında sıcak ışık | Kollarını açar, güler, giderek alçalan üç kez zıplar | Havuç vurgusu, zıplama |

## Metin ve seslendirme

- 3–6 sn: “Bu iki renk karışınca hangi renk oluşur?”
- 6–9 sn: konuşma yok. Metin ekranda kalır; cevap ipucu verilmez.

3–5 yaş grubu çoğunlukla okuyamaz; soru asıl olarak seslendirmeyle taşınacak.

## Kararlaştırılanlar

- Yapraklar bu turda gri kalır; mavi + sarı turunda yeşil olur.
- Bu denemede yalnızca Pandi vardır.

## 2. tur: mavi + sarı = yeşil (`PandiColorMachineGreen`, onaylandı)

Vuruşlar ve süreler ilk turla aynıdır (`timing.ts` → `BEATS`). Farklar:

- Havucun gövdesi önceki turdan turuncu kalır; boya yaprakları yeşile çevirir.
- Soru: “Mavi ile sarı karışınca hangi renk olur?”
- Soldan sağa: Lila, Pandi, makine, havuç, Pamuk (sola bakar). Beş öğe sığsın
  diye Pandi, makine ve havuç %75 boyuttadır; zemin çizgisi ve kamera sabittir.
- Yardımcılar yapraklara, tüplere, izleyiciye ve hazneye sırayla bakar; bekleme
  sırasında başlarını eğip düşünür, renk oluşunca kulaklarını kaldırır, sonda
  güler ve zıplar. Konuşmazlar; soruyu yalnızca Pandi sorar.

## Tam film (`PandiFilm`, 6118 kare ≈ 3 dk 24 sn)

Kaynak: `video/src/film/script.ts`. Kamera sabit; sahneler arasında ekrandan
aşağı lila boya akar. Replikler `video/voice/lines.json` içindedir.

| Sahne | Başlangıç | Süre | İçerik | Pandi'ye eşlik eden |
| --- | --- | --- | --- | --- |
| Açılış | 0:00 | 25,0 sn | Başlık, selam, renksiz bahçe, makinenin gelişi | – |
| Turuncu | 0:25 | 28,7 sn | Kırmızı + sarı, havucun gövdesi | Pıtı |
| Yeşil | 0:54 | 28,7 sn | Mavi + sarı, havucun yaprakları | Lila ve Pamuk |
| Mor | 1:22 | 28,7 sn | Kırmızı + mavi, üzüm | Fındık |
| Pembe | 1:51 | 28,7 sn | Kırmızı + beyaz, çiçek | Limon |
| Hatırlama | 2:20 | 35,3 sn | Dört soru; her birinde yaklaşık 3 sn bekleme | Sırayla Pıtı, Lila, Fındık, Limon |
| Büyük renk | 2:55 | 15,7 sn | “Bir, iki, üç!”; bahçe renklenir | – |
| Veda | 3:11 | 13,0 sn | Teşekkür ve “Hoşça kal!” | Lila ve Limon |

Bir renk turunun kareleri (`ROUND`): bakış 0, soru 222, bekleme 337, karışım 432,
boyama 525, kutlama 678, bitiş 862. Üzümün ve çiçeğin dalları kendi turlarında
gri kalır; yeşil, finalde bahçeyle birlikte gelir.
