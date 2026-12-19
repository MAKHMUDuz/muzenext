import type { ArtworkRecord } from "../types";
import { requireSource } from "./sources";

const CATALOGUE = requireSource("src-katalog");

/**
 * Real works from the Gazi University Painting and Sculpture Museum collection.
 * Every factual field below is taken from the museum's official artist pages
 * (resimheykelm.gazi.edu.tr) and the 2023 collection catalogue. Fields start
 * with "observationPrompt" are questions for the visitor, not factual claims.
 */
export const collection: ArtworkRecord[] = [
  {
    id: "malik-bayram-hazirligi",
    title: "Bayram Hazırlığı",
    artist: "Malik Aksel",
    year: "1939",
    technique: "Tuval üzerine yağlı boya",
    dimensions: "95,5 × 78 cm",
    image: "/collection/malik-aksel-bayram-hazirligi.jpg",
    imageAlt: "Malik Aksel, Bayram Hazırlığı, 1939: figürlerin ve ev eşyalarının yer aldığı yağlı boya resim",
    aspect: 0.806,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292861/malik-aksel",
    artistPageTitle: "Malik Aksel — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Bayram Hazırlığı, 1939, Tuval Üzerine Yağlı Boya, 95.5x78 cm”. Sanatçı, Resim-İş Bölümünün 1932'deki kurucuları arasındadır.",
    observationPrompt:
      "Resimde bayram öncesi hazırlığın hangi izlerini görüyorsun? Figürlerin duruşu ve eşyaların yerleşimi sana ne anlatıyor?",
    core: true,
    evidenceId: "ev-art-malik-bayram-hazirligi",
    slot: { wall: "left", index: 0 },
  },
  {
    id: "feyhaman-meyveler",
    title: "Meyveler",
    artist: "Feyhaman Duran",
    year: "1929",
    technique: "Tuval üzerine yağlı boya",
    dimensions: "66,5 × 79 cm",
    image: "/collection/feyhaman-duran-meyveler.jpg",
    imageAlt: "Feyhaman Duran, Meyveler, 1929: natürmort yağlı boya resim",
    aspect: 1.221,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292856/feyhaman-duran",
    artistPageTitle: "Feyhaman Duran — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Meyveler, 1929, Tuval Üzerine Yağlı Boya, 66.5x79 cm”.",
    observationPrompt:
      "Meyvelerin yüzeyindeki ışık ve gölge geçişlerine bak. Işığın geldiği yönü ve kompozisyonun ağırlık merkezini tarif edebilir misin?",
    core: true,
    evidenceId: "ev-art-feyhaman-meyveler",
    slot: { wall: "left", index: 1 },
  },
  {
    id: "kemaleddin-ankara-muallim-mektebi",
    title: "Ankara Muallim Mektebi",
    artist: "Mimar Kemaleddin",
    year: "1926",
    technique: "Kâğıt üzerine karışık teknik",
    dimensions: "49 × 108 cm",
    image: "/collection/mimar-kemaleddin-ankara-muallim-mektebi.jpg",
    imageAlt: "Mimar Kemaleddin, Ankara Muallim Mektebi, 1926: yapının cephesini gösteren karışık teknik çalışma",
    aspect: 2.167,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292852/mimar-kemaleddin",
    artistPageTitle: "Mimar Kemaleddin — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Ankara Muallim Mektebi, 1926, Kağıt Üzerine Karışık Teknik, 49x108 cm”. Eser, oyundaki tarihî binanın mimarına ait bir tasvirdir; oyundaki 3B bina ile bu 2B çalışma birebir aynı olmak zorunda değildir.",
    observationPrompt:
      "Bu tasviri 3B binanın cephesiyle karşılaştır: Hangi kütle, kemer ve pencere ögelerini burada da fark ediyorsun?",
    core: true,
    evidenceId: "ev-art-kemaleddin-ankara-muallim-mektebi",
    slot: { wall: "left", index: 2 },
  },
  {
    id: "halil-alemdagi",
    title: "Alemdağı",
    artist: "Halil Paşa",
    year: "1908",
    technique: "Tuval üzerine yağlı boya",
    dimensions: "44 × 50 cm",
    image: "/collection/halil-pasa-alemdagi.jpg",
    imageAlt: "Halil Paşa, Alemdağı, 1908: doğa manzarasını gösteren yağlı boya resim",
    aspect: 1.177,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292851/halil-pasa",
    artistPageTitle: "Halil Paşa — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Alemdağı, 1908, Tuval Üzerine Yağlı Boya, 44x50 cm”.",
    observationPrompt:
      "Manzaranın katmanlarına bak: Ufuk, ağaçlar ve gökyüzü hangi renk geçişleriyle ayrılıyor?",
    core: true,
    evidenceId: "ev-art-halil-alemdagi",
    slot: { wall: "left", index: 3 },
  },
  {
    id: "halil-kahireden",
    title: "Kahire'den",
    artist: "Halil Paşa",
    year: "1910",
    technique: "Tuval üzerine yağlı boya",
    dimensions: "55 × 35 cm",
    image: "/collection/halil-pasa-kahireden.jpg",
    imageAlt: "Halil Paşa, Kahire'den, 1910: şehir manzarasını gösteren yağlı boya resim",
    aspect: 0.646,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292851/halil-pasa",
    artistPageTitle: "Halil Paşa — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Kahire'den, 1910, Tuval Üzerine Yağlı Boya, 55x35 cm”. Arşiv bonusudur; ana görev için zorunlu değildir.",
    observationPrompt:
      "Dikey kompozisyonda yapıların ve gökyüzünün oranına bak. Sıcak ışığın resme etkisini nasıl tarif edersin?",
    core: false,
    evidenceId: "ev-art-halil-kahireden",
    slot: { wall: "left", index: 4 },
  },
  {
    id: "sururi-bayram-toreni",
    title: "Bayram Töreni",
    artist: "Sururi Taylan",
    year: "1933",
    technique: "Tuval üzerine yağlı boya",
    dimensions: "143 × 105 cm",
    image: "/collection/sururi-taylan-bayram-toreni.jpg",
    imageAlt: "Sururi Taylan, Bayram Töreni, 1933: kalabalık bir töreni betimleyen yağlı boya resim",
    aspect: 0.735,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292858/sururi-taylan",
    artistPageTitle: "Sururi Taylan — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Bayram Töreni, 1933, Tuval Üzerine Yağlı Boya, 143x105 cm”.",
    observationPrompt:
      "Kalabalığın içinde figürler nasıl gruplaşmış? Resmin merkezinde hangi hareket veya figür dikkatini çekiyor?",
    core: true,
    evidenceId: "ev-art-sururi-bayram-toreni",
    slot: { wall: "right", index: 0 },
  },
  {
    id: "namik-portre",
    title: "Portre",
    artist: "Namık İsmail",
    year: null,
    technique: "Kâğıt üzerine kurşunkalem ve pastel",
    dimensions: "36 × 28 cm",
    image: "/collection/namik-ismail-portre.jpg",
    imageAlt: "Namık İsmail, Portre: kâğıt üzerine kurşunkalem ve pastel portre",
    aspect: 0.764,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292857/namik-ismail",
    artistPageTitle: "Namık İsmail — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Portre, Kağıt Üzerine Kurşunkalem ve Pastel, 36x28 cm”. Resmî künyede yıl belirtilmemiştir; oyun bu nedenle yıl göstermez.",
    observationPrompt:
      "Yüzdeki çizgi yoğunluğuna ve gölgelere dikkat et. Kurşunkalem ile pastelin farklı dokusunu ayırt edebiliyor musun?",
    core: true,
    evidenceId: "ev-art-namik-portre",
    slot: { wall: "right", index: 1 },
  },
  {
    id: "cevat-bogazda-sabah",
    title: "Boğazda Sabah",
    artist: "Cevat Erkul",
    year: null,
    technique: "Tuval üzerine yağlı boya",
    dimensions: "47,5 × 62 cm",
    image: "/collection/cevat-erkul-bogazda-sabah.jpg",
    imageAlt: "Cevat Erkul, Boğazda Sabah: sabah ışığında Boğaz manzarasını gösteren yağlı boya resim",
    aspect: 1.322,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292859/cevat-erkul",
    artistPageTitle: "Cevat Erkul — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Boğazda Sabah, Tuval Üzerine Yağlı Boya, 47.5x62 cm”. Resmî künyede yıl belirtilmemiştir.",
    observationPrompt:
      "Sabah ışığının suya ve kıyıya yansımasını incele. Uzaklık hissini veren renk soluklaşmalarını fark ediyor musun?",
    core: true,
    evidenceId: "ev-art-cevat-bogazda-sabah",
    slot: { wall: "right", index: 2 },
  },
  {
    id: "esref-nuzhet-portresi",
    title: "Nüzhet İslimyeli Portresi",
    artist: "Eşref Üren",
    year: null,
    technique: "Duralit üzerine yağlı boya",
    dimensions: "45 × 37 cm",
    image: "/collection/esref-uren-nuzhet-islimyeli-portresi.jpg",
    imageAlt: "Eşref Üren, Nüzhet İslimyeli Portresi: duralit üzerine yağlı boya portre",
    aspect: 0.814,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292860/esref-uren",
    artistPageTitle: "Eşref Üren — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Nüzhet İslimyeli Portresi, Duralit Üzerine Yağlı Boya, 45x37 cm”. Resmî künyede yıl belirtilmemiştir.",
    observationPrompt:
      "Portredeki kişinin bakışı ve baş duruşu resme nasıl bir ifade katıyor? Arka planın sade tutulmasının etkisi ne olabilir?",
    core: true,
    evidenceId: "ev-art-esref-nuzhet-portresi",
    slot: { wall: "right", index: 3 },
  },
  {
    id: "malik-portre-1943",
    title: "Portre",
    artist: "Malik Aksel",
    year: "1943",
    technique: "Kontrplak üzerine yağlı boya",
    dimensions: "54 × 40 cm",
    image: "/collection/malik-aksel-portre-1943.jpg",
    imageAlt: "Malik Aksel, Portre, 1943: kontrplak üzerine yağlı boya portre",
    aspect: 0.756,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292861/malik-aksel",
    artistPageTitle: "Malik Aksel — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Portre, 1943, Kontrplak Üzerine Yağlı Boya, 54x40 cm”. Arşiv bonusudur; ana görev için zorunlu değildir.",
    observationPrompt:
      "Sanatçının aynı müzedeki Bayram Hazırlığı adlı eseriyle figür anlayışını karşılaştırmayı dene.",
    core: false,
    evidenceId: "ev-art-malik-portre-1943",
    slot: { wall: "right", index: 4 },
  },
  {
    id: "eren-bursa-kaplicalari",
    title: "Bursa Kaplıcaları",
    artist: "Eren Eyüboğlu",
    year: "1945",
    technique: "Kâğıt üzerine yağlı boya",
    dimensions: "44 × 64 cm",
    image: "/collection/eren-eyuboglu-bursa-kaplicalari.jpg",
    imageAlt: "Eren Eyüboğlu, Bursa Kaplıcaları, 1945: yapıları ve çevresini betimleyen yağlı boya resim",
    aspect: 1.491,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292869/eren-eyuboglu",
    artistPageTitle: "Eren Eyüboğlu — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Bursa Kaplıcaları, 1945, Kağıt Üzerine Yağlı Boya, 44x64 cm”.",
    observationPrompt:
      "Yapıların kütlesel biçimlenişine ve renk lekelerine bak. Resimde mimari ile doğa nasıl ilişkilenmiş?",
    core: true,
    evidenceId: "ev-art-eren-bursa-kaplicalari",
    slot: { wall: "back", index: 0 },
  },
  {
    id: "refik-soyut-kompozisyon",
    title: "Soyut Kompozisyon",
    artist: "Refik Epikman",
    year: "1963",
    technique: "Tuval üzerine yağlı boya",
    dimensions: "120 × 70 cm",
    image: "/collection/refik-epikman-soyut-kompozisyon.jpg",
    imageAlt: "Refik Epikman, Soyut Kompozisyon, 1963: soyut biçimlerden oluşan yağlı boya resim",
    aspect: 0.573,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292862/refik-epikman",
    artistPageTitle: "Refik Epikman — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Soyut Kompozisyon, 1963, Tuval Üzerine Yağlı Boya, 120x70 cm”.",
    observationPrompt:
      "Resimde figür yok. Biçimlerin dengesi, ritmi ve renk ilişkileri sana bir hareket hissi veriyor mu?",
    core: true,
    evidenceId: "ev-art-refik-soyut-kompozisyon",
    slot: { wall: "back", index: 1 },
  },
  {
    id: "turan-kenar-mahalle",
    title: "Kenar Mahalle",
    artist: "Turan Erol",
    year: "1969–2004",
    technique: "Tuval üzerine yağlı boya",
    dimensions: "130 × 115 cm",
    image: "/collection/turan-erol-kenar-mahalle.jpg",
    imageAlt: "Turan Erol, Kenar Mahalle, 1969–2004: mahalle yapılarını betimleyen yağlı boya resim",
    aspect: 0.905,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/293128/turan-erol",
    artistPageTitle: "Turan Erol — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Kenar Mahalle, 1969-2004, Tuval Üzerine Yağlı Boya, 130x115 cm”. Müzenin 2 Mart 2007'deki açılışı Turan Erol Retrospektif Sergisi ile yapılmıştır.",
    observationPrompt:
      "Eserin künyesindeki uzun tarih aralığına dikkat et. Mahalle dokusunu oluşturan biçimlerin 2004'e uzanan sürecini nasıl yorumlarsın?",
    core: true,
    evidenceId: "ev-art-turan-kenar-mahalle",
    slot: { wall: "back", index: 2 },
  },
  {
    id: "zeki-cami-sandallar",
    title: "Cami ve Sandallar",
    artist: "Zeki Faik İzer",
    year: null,
    technique: "Tuval üzerine yağlı boya",
    dimensions: "54 × 65 cm",
    image: "/collection/zeki-faik-izer-cami-ve-sandallar.jpg",
    imageAlt: "Zeki Faik İzer, Cami ve Sandallar: cami ve sandalları betimleyen yağlı boya resim",
    aspect: 1.214,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292865/zeki-faik-izer",
    artistPageTitle: "Zeki Faik İzer — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Cami ve Sandallar, Tuval Üzerine Yağlı Boya, 54x65 cm”. Resmî künyede yıl belirtilmemiştir.",
    observationPrompt:
      "Cami kütlesi ile sandalların biçimleri arasındaki ritmik ilişkiyi fark ediyor musun? Renkler nasıl bir denge kuruyor?",
    core: true,
    evidenceId: "ev-art-zeki-cami-sandallar",
    slot: { wall: "back", index: 3 },
  },
  {
    id: "eren-atli-arabalar",
    title: "Atlı Arabalar",
    artist: "Eren Eyüboğlu",
    year: null,
    technique: "Tuval üzerine yağlı boya",
    dimensions: "50 × 73,5 cm",
    image: "/collection/eren-eyuboglu-atli-arabalar.jpg",
    imageAlt: "Eren Eyüboğlu, Atlı Arabalar: atlı arabaları betimleyen yağlı boya resim",
    aspect: 1.493,
    artistPageUrl: "https://resimheykelm.gazi.edu.tr/view/page/292869/eren-eyuboglu",
    artistPageTitle: "Eren Eyüboğlu — Gazi Üniversitesi Resim ve Heykel Müzesi",
    catalogueNote:
      "Resmî sanatçı sayfasındaki künye: “Atlı Arabalar, Tuval Üzerine Yağlı Boya, 50x73.5 cm”. Resmî künyede yıl belirtilmemiştir. Arşiv bonusudur; ana görev için zorunlu değildir.",
    observationPrompt:
      "Hareketi veren tekrarlar neler? Aynı sanatçının Bursa Kaplıcaları eseriyle renk ve kompozisyon açısından benzerlikleri var mı?",
    core: false,
    evidenceId: "ev-art-eren-atli-arabalar",
    slot: { wall: "back", index: 4 },
  },

  // --- Atatürk'ün İzinde (sergi salonu giriş duvarı) ----------------------
  {
    id: "mustafa-aslier-biz-ve-ataturk",
    title: "Biz ve Atatürk",
    artist: "Mustafa Aslıer",
    year: "1984",
    technique: "Gravür (50/70, 2. seri)",
    dimensions: "51 × 42,5 cm",
    image: "/collection/mustafa-aslier-biz-ve-ataturk.jpg",
    imageAlt: "Mustafa Aslıer, Biz ve Atatürk, 1984: Atatürk'ü konu alan gravür baskı",
    aspect: 0.847,
    artistPageUrl: CATALOGUE.url,
    artistPageTitle: "Gazi Üniversitesi Resim ve Heykel Müzesi Koleksiyonu 2023 (katalog, s. 89)",
    catalogueNote:
      "2023 koleksiyon kataloğundaki künye: “Biz ve Atatürk, 1984, Gravür 50/70 (2.seri), 51x42.5 cm”. Eser, Atatürk'ün İzinde görevi kapsamında sergilenmektedir.",
    observationPrompt:
      "Gravürdeki çizgi yoğunluğuna bak: Atatürk figürü ile çevresindeki ögeler hangi çizgi katmanlarıyla ayrılıyor?",
    core: false,
    missionId: "m7-ataturk",
    bonus: false,
    evidenceId: "ev-ataturk-aslier",
    slot: { wall: "front-left", index: 0 },
  },
  {
    id: "sukru-erturk-ataturk-portresi",
    title: "Atatürk Portresi",
    artist: "Şükrü Ertürk",
    year: "2010",
    technique: "Taille-douce gravür baskı",
    dimensions: "23 × 30 cm",
    image: "/collection/sukru-erturk-ataturk-portresi.jpg",
    imageAlt: "Şükrü Ertürk, Atatürk Portresi, 2010: taille-douce gravür baskı",
    aspect: 0.773,
    artistPageUrl: CATALOGUE.url,
    artistPageTitle: "Gazi Üniversitesi Resim ve Heykel Müzesi Koleksiyonu 2023 (katalog, s. 182)",
    catalogueNote:
      "2023 koleksiyon kataloğundaki künye: “Atatürk Portresi, 2010, Taille-douce Gravür Baskı, 23x30 cm”.",
    observationPrompt:
      "Taille-douce tekniğinde çizgilerin inceliği ışık-gölge etkisini belirler. Yüzdeki en koyu ve en açık alanları bul.",
    core: false,
    missionId: "m7-ataturk",
    bonus: false,
    evidenceId: "ev-ataturk-erturk",
    slot: { wall: "front-left", index: 1 },
  },
  {
    id: "atanas-karacoban-ataturk",
    title: "Atatürk",
    artist: "Atanas Karaçoban",
    year: "2013",
    technique: "Kâğıt üzerine kara kalem",
    dimensions: "43 × 33 cm",
    image: "/collection/atanas-karacoban-ataturk.jpg",
    imageAlt: "Atanas Karaçoban, Atatürk, 2013: kâğıt üzerine kara kalem portre",
    aspect: 0.814,
    artistPageUrl: CATALOGUE.url,
    artistPageTitle: "Gazi Üniversitesi Resim ve Heykel Müzesi Koleksiyonu 2023 (katalog, s. 235)",
    catalogueNote:
      "2023 koleksiyon kataloğundaki künye: “Atatürk, 2013, Kağıt Üzerine Kara Kalem / Charcoal on Paper, 43x33 cm”.",
    observationPrompt:
      "Kara kalemde gölge, çizgilerin sıklığıyla kurulur. Bakışın ve yüz hatlarının hangi bölgelerde daha yoğun çizildiğine dikkat et.",
    core: false,
    missionId: "m7-ataturk",
    bonus: false,
    evidenceId: "ev-ataturk-karacoban",
    slot: { wall: "front-left", index: 2 },
  },
  {
    id: "namik-kemal-sarikavak-kultur-ve-ataturk",
    title: "Kültür ve Atatürk",
    artist: "Namık Kemal Sarıkavak",
    year: "2005",
    technique: "Sayısal baskı (fotoblok üzerine)",
    dimensions: "100 × 70 cm",
    image: "/collection/namik-kemal-sarikavak-kultur-ve-ataturk.jpg",
    imageAlt: "Namık Kemal Sarıkavak, Kültür ve Atatürk, 2005: sayısal baskı",
    aspect: 0.667,
    artistPageUrl: CATALOGUE.url,
    artistPageTitle: "Gazi Üniversitesi Resim ve Heykel Müzesi Koleksiyonu 2023 (katalog, s. 297)",
    catalogueNote:
      "2023 koleksiyon kataloğundaki künye: “Kültür ve Atatürk, 2005, Sayısal Baskı (Fotoblok Üzerine) / Digital Print on Photobloke, 100x70 cm”.",
    observationPrompt:
      "Sayısal baskıda katmanlar nasıl birleşiyor? Atatürk ve kültür ögeleri arasındaki görsel bağlantıyı tarif et.",
    core: false,
    missionId: "m7-ataturk",
    bonus: false,
    evidenceId: "ev-ataturk-sarikavak",
    slot: { wall: "front-right", index: 0 },
  },
  {
    id: "mustafa-tomekce-ataturk-bustu",
    title: "50. Yıl Atatürk Büstü",
    artist: "Mustafa Tömekçe",
    year: "1973",
    technique: "Fiberdöküm (fiberglass)",
    dimensions: "70 × 47 × 30 cm",
    image: "/collection/mustafa-tomekce-ataturk-bustu.jpg",
    imageAlt: "Mustafa Tömekçe, 50. Yıl Atatürk Büstü, 1973: fiberdöküm heykel",
    aspect: 0.667,
    artistPageUrl: CATALOGUE.url,
    artistPageTitle: "Gazi Üniversitesi Resim ve Heykel Müzesi Koleksiyonu 2023 (katalog, s. 326)",
    catalogueNote:
      "2023 koleksiyon kataloğundaki künye: “50.Yıl Atatürk Büstü, 1973, Fiberdöküm / Fiberglass, 70x47x30 cm”. Cumhuriyet'in 50. yılı için yapılmış bir büsttür.",
    observationPrompt:
      "Heykelde yüzeyin pürüzlülüğü malzemeden gelir. Büstün hangi açılardan ışığı farklı tuttuğuna bak.",
    core: false,
    missionId: "m7-ataturk",
    bonus: false,
    evidenceId: "ev-ataturk-bust",
    slot: { wall: "front-right", index: 1 },
  },
];

const artworkMap = new Map(collection.map((artwork) => [artwork.id, artwork]));

export function getArtwork(id: string): ArtworkRecord | undefined {
  return artworkMap.get(id);
}

export const coreCollection: ArtworkRecord[] = collection.filter((artwork) => artwork.core);
export const bonusCollection: ArtworkRecord[] = collection.filter((artwork) => !artwork.core);

export function artworkHotspotId(artworkId: string): string {
  return `hs-art-${artworkId}`;
}

/** World placement for each artwork (shared by the engine and the mini-map). */
export const ARTWORK_WALL_X = 12.86;
export const ARTWORK_BACK_Z = -11.86;
export const ARTWORK_SIDE_Z: Record<number, number> = {
  0: -1.7,
  1: -3.75,
  2: -5.8,
  3: -7.85,
  4: -9.9,
};
export const ARTWORK_BACK_X: Record<number, number> = {
  0: -7.2,
  1: -3.6,
  2: 0,
  3: 3.6,
  4: 7.2,
};

export interface ArtworkPlacement {
  x: number;
  z: number;
  /** Yaw (radians) the visitor faces when standing at the approach point. */
  rotationY: number;
  approach: { x: number; z: number };
  hotspot: { x: number; z: number };
}

export function getArtworkPlacement(artwork: ArtworkRecord): ArtworkPlacement {
  const { wall, index } = artwork.slot;
  if (wall === "left") {
    const z = ARTWORK_SIDE_Z[index] ?? -5;
    return {
      x: -ARTWORK_WALL_X,
      z,
      rotationY: Math.PI / 2,
      approach: { x: -10.9, z },
      hotspot: { x: -ARTWORK_WALL_X + 0.25, z },
    };
  }
  if (wall === "right") {
    const z = ARTWORK_SIDE_Z[index] ?? -5;
    return {
      x: ARTWORK_WALL_X,
      z,
      rotationY: -Math.PI / 2,
      approach: { x: 10.9, z },
      hotspot: { x: ARTWORK_WALL_X - 0.25, z },
    };
  }
  if (wall === "front-left" || wall === "front-right") {
    const sign = wall === "front-left" ? -1 : 1;
    const x = sign * (4.6 + index * 2.4);
    return {
      x,
      z: -0.1,
      rotationY: Math.PI,
      approach: { x, z: -1.6 },
      hotspot: { x, z: -0.42 },
    };
  }
  const x = ARTWORK_BACK_X[index] ?? 0;
  return {
    x,
    z: ARTWORK_BACK_Z,
    rotationY: 0,
    approach: { x, z: -9.5 },
    hotspot: { x, z: ARTWORK_BACK_Z + 0.25 },
  };
}
