import type { InfoPanelDef } from "../types";

const RECONSTRUCTION_NOTICE =
  "3B bina, resmî “Binamızın Tarihi” metnindeki kütle ve cephe tarifine dayanan prosedürel bir dijital rekonstrüksiyondur; rölöve ölçüsü ve bezeme detayları yorum içerir.";

const INTERIOR_NOTICE =
  "İç mekân birebir güncel kullanım değildir: koleksiyonu göstermek için tasarlanmış temsilî bir sergi alanıdır. Tarihî oda organizasyonu yalnızca resmî kaynaktaki tarifle anlatılır.";

export const infoPanels: Record<string, InfoPanelDef> = {
  "hs-facade": {
    hotspotId: "hs-facade",
    eyebrow: "Bölüm I · Cephe",
    title: "Taşların Hafızası",
    dateLabel: "1927 tasarımı · 1930'da tamamlanan yapı",
    lead: "Bugün Rektörlük Binası olarak kullanılan tarihî yapı, kesme taş cephesi ve simetrik planıyla I. Millî Mimarlık Dönemi'nin son örneklerinden biridir.",
    paragraphs: [
      "Yapı orta doğrultulara göre simetrik planlanmıştır. Orta bölüm ön ve arka yüzlerde yüzeyden dışarı taşırılmış; arka köşelerdeki çıkıntılar beşik çatılarla kule görünümü kazanmıştır. Yan bölümler bodrum katla birlikte dört, orta bölüm beş katlıdır; girişin üzerindeki orta bölümde gözlemevi olarak düşünülen altıncı bir kat daha bulunur.",
      "Dışa bakan yüzler kesme taşla kaplanmış, üzeri kiremit kaplı kırma bir ahşap çatıyla örtülmüştür. Bodrum kat, zemin kat döşemesi seviyesinden geçen sürekli taş bir kuşakla ayrılır; pencereler yüzeyden girinti yapan düşey panolar içine açılmıştır ve yüzey düzenlemesi geniş saçaklarla biter.",
      "Birinci kat pencereleri sivri kemerlerle geçilmiş; diğer pencereler büyük dikdörtgen ya da kare açıklıklar olarak biçimlendirilmiştir. Oyundaki 3B modelde bu tarif esas alınmış; taş blok dizilimi, kemer oranları ve süsleme detayları yorumlanmıştır.",
    ],
    factIds: ["fact-arch-symmetry", "fact-arch-mass", "fact-arch-facade", "fact-arch-windows"],
    architectureIds: ["arch-symmetry", "arch-mass", "arch-facade", "arch-windows"],
    sourceIds: ["src-bina"],
    awardEvidenceIds: ["ev-facade"],
    visual: "none",
    reconstructionNotice: RECONSTRUCTION_NOTICE,
  },
  "hs-portico": {
    hotspotId: "hs-portico",
    eyebrow: "Bölüm I · Revak",
    title: "Beş Kemerin Altında",
    dateLabel: "Mimar Kemaleddin · 1927 projesi",
    lead: "Ana girişin önünde iki kat yüksekliğinde, beyaz mermer sütunlarla taşınan beş sivri kemerli bir revak yükselir.",
    paragraphs: [
      "Resmî tarife göre revakın sütun başlıkları stalâktitlidir. Revakın üzerinde kare açıklıklarla belirlenmiş kapalı bir balkon, onun üzerinde de üstü açık bir teras yer alır. Kapalı balkonun açıklıkları kırmızı mermerden dörtlü sütunlarla ayrılmıştır.",
      "Mimar Kemaleddin, sütunları taşıyıcı niteliklerinden çok yüzeylerdeki keskin hatları yumuşatıcı görsel özellikleri için kullanmıştır; giriş revakı ve balkon taşıyıcıları betonarme sütunlarla çözümlenmiştir.",
      "Oyunda revak beş açıklıkla modellenmiştir; sütun kümeleri, stalâktit başlıklar ve kırmızı mermer dörtlü sütunlar resmî metindeki tarife göre stilize edilmiştir.",
    ],
    factIds: ["fact-arch-portico"],
    architectureIds: ["arch-portico", "arch-balcony"],
    sourceIds: ["src-bina"],
    awardEvidenceIds: ["ev-portico"],
    visual: "none",
    reconstructionNotice: RECONSTRUCTION_NOTICE,
  },
  "hs-kemaleddin": {
    hotspotId: "hs-kemaleddin",
    eyebrow: "Bölüm I · Mimar",
    title: "Mimar Kemaleddin'in Son Eseri",
    dateLabel: "Temel atma: 8 Ağustos 1927, saat 17.00",
    lead: "Gazi İlk Muallim Mektebi olarak anılan tarihî yapı, Mimar Kemaleddin'in son eseridir. Temeli 8 Ağustos 1927 günü saat 17.00'de “Gazi Mustafa Kemal Paşa Muallim Mektebi” adına atılmıştır.",
    paragraphs: [
      "Yapı, I. Millî Mimarlık Dönemi'nin son örneklerinden biridir. Özgün projenin zemin kat planı 1927 tarihlidir. Resmî metin, tasarımın dönemin mimarlık tartışmaları içinde eleştirildiğini ve Mimar Kemaleddin'in istemeden birçok değişiklik yapmak zorunda kaldığını aktarır.",
      "Okulun yapımı 1930 yılında tamamlanmış ve tarihî binada eğitime 1930'da Ankara Gazi İlk ve Orta Muallim Mektebi adıyla başlanmıştır. 1926 kurumun kuruluşu, 1927 bu binanın temeli, 1930 ise bu binada eğitimin başlangıcıdır.",
      "Aşağıdaki tarihî fotoğraf ile 3B rekonstrüksiyonu karşılaştırabilirsin. Fotoğraf Gazi Üniversitesi'nin resmî “Binamızın Tarihi” sayfasında yayımlanan görseldir; 3B model ise ölçülü bir rölöve değil, metne dayalı dijital bir yorumdur.",
    ],
    factIds: ["fact-1927-foundation", "fact-1927-tasarim", "fact-1930-education"],
    figureIds: ["fig-kemaleddin"],
    architectureIds: ["arch-symmetry", "arch-portico"],
    sourceIds: ["src-bina"],
    awardEvidenceIds: ["ev-kemaleddin"],
    visual: "photo-compare",
    reconstructionNotice: RECONSTRUCTION_NOTICE,
    comparisonImage: {
      src: "/collection/tarihi-bina-fotografi.jpg",
      alt: "Gazi Üniversitesi arşivinden, tarihî binanın cephesini gösteren eski fotoğraf",
      caption: "Resmî “Binamızın Tarihi” sayfasındaki tarihî bina fotoğrafı.",
      sourceId: "src-bina",
      note: "Eski fotoğraf ile oyundaki 3B rekonstrüksiyon ölçek ve detay açısından birebir aynı değildir.",
    },
  },
  "hs-atelier": {
    hotspotId: "hs-atelier",
    eyebrow: "Bölüm IV · Atölye",
    title: "Sanatın Doğuşu: 1932",
    dateLabel: "1932",
    lead: "Türkiye'nin sanat eğitimcisi yetiştiren ilk kurumu olan Resim-İş Bölümü 1932'de bu çatı altında kuruldu.",
    paragraphs: [
      "Yurt dışı eğitimlerini tamamlayarak yurda dönen Malik Aksel, Hayrullah Örs, Şinasi Barutçu, İsmail Hakkı Uludağ ve Mehmet Ali Atademir ile birlikte Resim-İş Bölümü kuruldu. Resmî kaynak, bu bölümü Türkiye'nin sanat eğitimcisi yetiştiren ilk kurumu olarak tanımlar.",
      "Resmî sayfaya göre atölyeler, dönemin kısıtlı imkânlarına rağmen Avrupa'dan getirtilen malzemelerle donatıldı.",
      "Buradaki şövale, boya tüpleri ve çizim masası temsilî sergi dekorudur; tarihî atölyenin birebir eşyası değildir.",
    ],
    factIds: ["fact-1932-art-dept", "fact-1929-tonguc"],
    figureIds: ["fig-malik"],
    architectureIds: ["arch-interior"],
    sourceIds: ["src-muze"],
    awardEvidenceIds: ["ev-art-dept-1932"],
    visual: "atelier",
    reconstructionNotice: INTERIOR_NOTICE,
  },
  "hs-case-1934": {
    hotspotId: "hs-case-1934",
    eyebrow: "Bölüm IV · Vitrin",
    title: "Koridordan Müzeye: 1934",
    dateLabel: "1934",
    lead: "Enstitünün üst kat koridorlarında Ankara'nın ilk sanat müzesinin temelleri atıldı.",
    paragraphs: [
      "1934 yılında enstitü müdürü İsmail Hakkı Tonguç, bulunan eserlerin daimi sergilenmesi ve öğretimde yararlanılması için bir mekân tahsis edilmesi gerekliliğini gündeme getirdi. Eserler üst kat koridorlarında sergilendi.",
      "Sürecin başlangıcında, Resim-İş Bölümü kurucularından Malik Aksel'in enstitü binasında Osmanlı Devleti'nin son dönemine ait eserler, değerli eşyalar ve belgeler bulması yer alır.",
      "Bu vitrindeki belge ve fotoğraf çerçeveleri temsilîdir; müzecilik fikrinin 1934'teki kurumsallaşmasını anımsatmak için yerleştirilmiştir.",
    ],
    factIds: ["fact-1934-museum-idea", "fact-1929-tonguc"],
    figureIds: ["fig-tonguc", "fig-malik"],
    architectureIds: ["arch-interior"],
    sourceIds: ["src-muze"],
    awardEvidenceIds: ["ev-museum-1934"],
    visual: "case",
    reconstructionNotice: INTERIOR_NOTICE,
  },
  "hs-quote-wall": {
    hotspotId: "hs-quote-wall",
    eyebrow: "Lobi · Belge Panosu",
    title: "İrfan Ordusu",
    lead: "Gazi Üniversitesi Resim ve Heykel Müzesi'nin resmî “Müze Hakkında” sayfasında Atatürk'e atfen aktarılan söz.",
    paragraphs: [
      "“Bir millet savaş meydanlarında ne kadar parlak zaferler elde ederse etsin o zaferlerin devamlı sonuç vermesi ancak irfan ordusuyla mümkündür.”",
      "Resmî müze sayfası, Cumhuriyet'in kalkınma hamlesinde eğitim ordusunun yetiştirilmesini öne çıkarır ve bu sözü aktarır. Oyunda Atatürk'e atfedilen tüm ifadeler yalnızca resmî kaynaklarda aktarılan cümlelerle sınırlıdır; kurgusal konuşmalara veya ziyaretlere yer verilmez.",
      "Bu pano bonus bir kanıt sunar; yedi ana bölümün tamamlanması için zorunlu değildir.",
    ],
    factIds: ["fact-ataturk-quote"],
    figureIds: ["fig-ataturk"],
    architectureIds: [],
    sourceIds: ["src-muze"],
    awardEvidenceIds: ["ev-quote-ataturk"],
    visual: "quote",
  },
};

/** Styles for the "visual" hint rendered above the paragraphs in InfoPanel. */
export type InfoPanelKey = keyof typeof infoPanels;
