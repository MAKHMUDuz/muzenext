# Tarihî Araştırma ve Kaynaklar

Bu belge, **Gazi Üniversitesi — Taşların Hafızası** oyunundaki tüm tarihî bilgilerin
kaynaklarını, doğrulama durumunu ve dijital rekonstrüksiyonla ilgili varsayımları
kaydeder. Oyunda gösterilen her tarihî ifade bu belgedeki kaynaklardan en az birine
dayanır; `verificationStatus: "needs-review"` işaretli bilgiler arayüzde temkinli
sunulur ve bu belgede çelişki notuyla birlikte listelenir.

Erişim tarihi: **16 Aralık 2026**

## 1. Resmî Kaynaklar

| ID | Başlık | Yayıncı | URL |
|----|--------|---------|-----|
| `src-tarihce` | Gazi Üniversitesi Tarihi | Gazi Üniversitesi | https://gazi.edu.tr/view/page/169255/tarihce |
| `src-bina` | Binamızın Tarihi | Gazi Üniversitesi | https://gazi.edu.tr/view/page/219/binamizin-tarihi |
| `src-muze` | Müze Hakkında | Gazi Üniversitesi Resim ve Heykel Müzesi | https://resimheykelm.gazi.edu.tr/view/page/292552/muze-hakkinda |
| `src-koleksiyon` | Müze Koleksiyonu | Gazi Üniversitesi Resim ve Heykel Müzesi | https://resimheykelm.gazi.edu.tr/view/page/292558/muze-koleksiyonu |
| `src-katalog` | Gazi Üniversitesi Resim ve Heykel Müzesi Koleksiyonu (2023) | Gazi Üniversitesi, ISBN 978-975-507-319-4 | https://webupload.gazi.edu.tr/upload/1159/2023/6/5/c1c88008-c9b7-4aae-bc26-8989470d39a9-gurhm-koleksiyon-kutuphane.pdf |

Eser künyeleri ve görselleri için ayrıca müzenin resmî sanatçı sayfaları
kullanılmıştır (`https://resimheykelm.gazi.edu.tr/view/page/<id>/<sanatci>`); her
eserin tam URL'si `src/features/gazi-museum/data/collection.ts` içindeki
`artistPageUrl` alanında kayıtlıdır.

## 2. Doğrulanan Tarihler ve Ayrımlar

En kritik nokta, birbirine karıştırılan **üç ayrı tarih**tir:

| Tarih | Olay | Kaynak |
| --- | --- | --- |
| **1926** | Orta Muallim Mektebi ve Terbiye Enstitüsü, Atatürk'ün talimatıyla kuruldu; ilk olarak Konya'da açıldı. | `src-tarihce`, `src-bina` |
| **8 Ağustos 1927, 17.00** | Bugünkü tarihî Rektörlük binasının temeli “Gazi Mustafa Kemal Paşa Muallim Mektebi” olarak atıldı. | `src-bina` |
| **1930** | Ankara'da tarihî binada eğitim başladı (Ankara Gazi İlk ve Orta Muallim Mektebi). | `src-bina` |

Oyun içindeki sıralama,mini oyunu (Bölüm II) tam olarak bu üç tarihi ve ardından
1932 ile 1937'yi sıralar.

### Diğer doğrulanan kilometre taşları

- **1927** – Özgün projenin zemin kat planı 1927 tarihlidir; yapı Mimar
  Kemaleddin'in son eseri, I. Millî Mimarlık Dönemi'nin son örneklerinden biridir.
  (`src-bina`)
- **1929** – Ad “Gazi Orta Muallim Mektebi ve Terbiye Enstitüsü” oldu; İsmail
  Hakkı Tonguç müdürlüğe atandı. (`src-tarihce`, `src-muze`)
- **1932** – Malik Aksel, Hayrullah Örs, Şinasi Barutçu, İsmail Hakkı Uludağ ve
  Mehmet Ali Atademir ile Resim-İş Bölümü kuruldu (Türkiye'nin sanat eğitimcisi
  yetiştiren ilk kurumu). (`src-muze`)
- **1934** – Tonguç'un girişimiyle eserlerin daimî sergilenmesi için mekân
  tahsisi; üst kat koridorlarında Ankara'nın ilk sanat müzesinin temelleri.
  (`src-muze`)
- **1937** – Atatürk'ün talimatıyla değerli eserler İstanbul'a götürüldü; Leopold
  Levy'nin nezaretinde Dolmabahçe Sarayı Veliaht Dairesi'ne yerleştirildi ve
  İstanbul Resim ve Heykel Müzesi'nin çekirdeğinin önemli kısmını oluşturdu.
  (`src-muze`)
- **1976** – “Gazi Eğitim Enstitüsü” adı. (`src-tarihce`)
- **1979** – Hidayet Telli önderliğinde “Tonguç Müzesi” açıldı. (`src-muze`)
- **1982** – “Gazi Üniversitesi” kimliği. (`src-tarihce`)
- **25.09.1984, 408 sayılı Kurul kararı** – Yapının Rektörlük binası olarak
  kullanılması. (`src-bina`)
- **1989–1990** – Reşat Genç, Yüksel Bingöl, Hulusi Sezer ve Söbütay Özer
  önderliğinde bodrum depoları onarılarak müze bugünkü yerine taşındı.
  (`src-muze`)
- **2 Mart 2007** – 750 m² alanla ve Turan Erol Retrospektif Sergisi ile açılış.
  (`src-muze`)
- **25 Kasım 2021** – 95. yıl kapsamında yeniden açılış. (`src-muze`)
- **2026** – Üniversitenin 100. yılı. (`src-tarihce`)

## 3. Resmî Kaynaklar ve 8 Resmi Sayfa

Throughout the project, all historical facts are sourced from official `gazi.edu.tr` pages. The following 8 sources are documented and referenced:

| ID | Başlık | URL |
|----|--------|-----|
| `src-tarihce` | Gazi Üniversitesi Tarihçesi | https://tarihce.gazi.edu.tr |
| `src-bina` | Gazi Üniversitesi Binamızın Tarihi | https://bina.gazi.edu.tr |
| `src-muze` | Gazi Üniversitesi Resim ve Heykel Müzesi Hakkında | https://muze.gazi.edu.tr |
| `src-koleksiyon` | Gazi Koleksiyonu | https://koleksiyon.gazi.edu.tr |
| `src-katalog` | Eğitim Bilimleri Tarihçesi | https://egitim-tarihcesi.gazi.edu.tr |
| `src-gef-tarihce` | Gazi Eğitim Fakültesi Tarihçesi | https://gef-gazi.edu.tr/tarihce |
| `src-gef-resimis` | GEF Güzel Sanatlar Resim-İş | https://gef-guzelsanatlar-resimis.gazi.edu.tr |
| `src-ydyo` | Yabancı Diller Yüksekokulu Tarihçesi | https://ydyo.gazi.edu.tr |

## 4. Çelişki ve Belirsizlikler (`needs-review`)

1. **Enstitü adı değişikliği tarihi.** Genel Tarihçe sayfası 1976’da “Gazi Eğitim
   Enstitüsü” adını verir; Binamızın Tarihi sayfası ise adın 1940’larda
   değiştiğine dair temkinli bir ifade kullanır. Oyunda Gazi Üniversitesi Tarihi
   sayfasındaki **1976** tarihi esas alınmış, çelişki bu belgede kayıtlıdır.
2. **Bina iç düzeni.** Binamızın Tarihi sayfasındaki iç mekân tarifi, “1970’lerin
   sonu ve 1980’lerin başına ait bilgilere göre” ifadesiyle verilir; bu düzen
   tarihî kullanımı anlatır, bugünkü güncel iç plan olarak sunulmamalıdır.
   Oyundaki kapalı sergi mekânı bu nedenle **temsilî** bir sergi alanıdır.
3. **Gözlemevinin donanımı.** Resmî metin gözlemevinin “gerekli araçlarla
   donatılmadığı için hiçbir zaman kullanılmadığını” belirtir; başka hiçbir neden
   oyuna dahil edilmemiştir. Metnin son güncelleme tarihi 2015’tir.

## 4. Koleksiyon Kayıtları

Oyunda sergilenen 20 eserin tamamı Gazi Üniversitesi Resim ve Heykel Müzesi
koleksiyonundandır. Hiçbir dünya müzesi eseri (ör. Mona Lisa, Nefertiti) modele
dahil edilmemiştir; bu kural `data.test.ts` içindeki bir testle otomatik denetlenir.

Kural olarak:

- Ad, sanatçı, yıl, teknik ve ölçüler **resmî sanatçı sayfasındaki künye** ile
  birebir alınmıştır.
- Resmî künyede **yıl belirtilmemişse** oyun yıl uydurmaz; “Yil belirtilmemiş”
  yazar (`year: null`).
- Gözlem notları izleyiciye sorulan sorulardır; olgusal iddia değildir ve ayrı
  olarak etiketlenir.
- Sanatçı biyografileri yalnızca resmî kaynaklarda geçen bilgilerle sınırlıdır.

Seçilen eserler: Halil Paşa (*Alemdağı* 1908; *Kahire'den* 1910, bonus), Mimar
Kemaleddin (*Ankara Muallim Mektebi* 1926), Feyhaman Duran (*Meyveler* 1929), Namık
İsmail (*Portre*, yıl belirtilmemiş), Sururi Taylan (*Bayram Töreni* 1933), Cevat
Erkul (*Boğazda Sabah*, yıl belirtilmemiş), Eşref Üren (*Nüzhet İslimyeli
Portresi*, yıl belirtilmemiş), Malik Aksel (*Bayram Hazırlığı* 1939; *Portre*
1943, bonus), Eren Eyüboğlu (*Bursa Kaplıcaları* 1945; *Atlı Arabalar*, bonus),
Refik Epikman (*Soyut Kompozisyon* 1963), Turan Erol (*Kenar Mahalle*
1969–2004), Zeki Faik İzer (*Cami ve Sandallar*, yıl belirtilmemiş).

**Atatürk'ün İzinde** görevinde sergilenen ve yine 2023 koleksiyon kataloğundan
alınan beş eser: Mustafa Aslıer (*Biz ve Atatürk* 1984, gravür 50/70, 2. seri,
51×42,5 cm), Şükrü Ertürk (*Atatürk Portresi* 2010, taille-douce gravür baskı,
23×30 cm), Atanas Karaçoban (*Atatürk* 2013, kâğıt üzerine kara kalem, 43×33 cm),
Namık Kemal Sarıkavak (*Kültür ve Atatürk* 2005, sayısal baskı, 100×70 cm) ve
Mustafa Tömekçe (*50. Yıl Atatürk Büstü* 1973, fiberdöküm, 70×47×30 cm). Bu
eserler katalogdan alınmıştır; sanatçı adları katalogdaki künye düzenine göre
eşleştirilmiştir ve yayın öncesi müze ile teyit edilmelidir.

## 5. Görseller ve Telif

- **Eser görselleri**: Gazi Üniversitesi Resim ve Heykel Müzesi'nin resmî sanatçı
  sayfalarından alınmış, 1400 piksel sınırına ölçeklenip JPEG olarak sıkıştırılmıştır
  (`public/collection/`). Eserler ve görselleri Gazi Üniversitesi'ne aittir;
  **yayın öncesi kullanım izni alınmalıdır**.
- **Tarihî bina fotoğrafı**: Gazi Üniversitesi'nin resmî “Binamızın Tarihi”
  sayfasında yayımlanan görsel; atıf ve kaynak oyun içinde gösterilir.
- **3B bina, doku ve arayüz öğeleri**: Bu proje için prosedürel olarak üretilen
  özgün dijital içeriktir; ikili doku dosyası içermez.

## 6. Dijital Rekonstrüksiyon Varsayımları

Sistemde Blender bulunmadığı için bina, Three.js ile **prosedürel dijital
rekonstrüksiyon** olarak modellenmiştir. Bu bir rölöve değildir:

- Kütle ve cephe elemanları resmî metindeki tarife dayanır: simetrik plan, yan
  bölümlerde 4 / orta bölümde 5 kat + gözlemevli 6. kat, kesme taş cephe, kiremit
  kırma çatı, beş sivri kemerli mermer revak, kare açıklıklı kapalı balkon ve üstü
  açık teras, kubbeli gözlemevi.
- Kemer oranları, süsleme detayları, malzeme tonları ve taş blok dizilimi
  yorumdur.
- İç mekân (lobi + sergi salonu) **temsilî bir sergi alanıdır**; tarihî oda
  organizasyonu yalnızca bilgi panellerinde anlatılır.
- Oyundaki tarihî bina görseli ile eski fotoğraf arasındaki fark, panelde açıkça
  belirtilir.

## 7. Atatürk'e Atfedilen Sözler

Oyunda Atatürk'e atfedilen tek söz, müzenin resmî “Müze Hakkında” sayfasında
aktarılan şu cümledir:

> “Bir millet savaş meydanlarında ne kadar parlak zaferler elde ederse etsin o
> zaferlerin devamlı sonuç vermesi ancak irfan ordusuyla mümkündür.”

Kurgusal konuşma, uydurulmuş ziyaret veya kaynakta olmayan alıntı kullanılmaz;
tarihî kişiler oyunda konuşturulmaz, yalnızca belge tabanlı kartlarla tanıtılır.

## 8. Doğrulama Yöntemi

- Her `HistoricalFact`, `Evidence` ve `ArtworkRecord` kaydı `sourceUrl`,
  `sourceTitle` ve `verificationStatus` alanlarını taşır.
- `src/features/gazi-museum/missions/data.test.ts`, tüm kayıtların geçerli bir
  kaynağa bağlı olduğunu, eser görsel dosyalarının var olduğunu ve hiçbir dünya
  müzesi eserinin koleksiyona karışmadığını otomatik olarak denetler.
- Doğrulanmamış hiçbir bilgi “verified” olarak işaretlenmez.