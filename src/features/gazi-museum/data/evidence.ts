import type { Evidence } from "../types";
import { collection } from "./collection";
import { requireSource } from "./sources";

interface EvidenceSeed {
  id: string;
  title: string;
  description: string;
  historicalDate?: string;
  sourceId: string;
  image?: string;
  imageAlt?: string;
  missionId: string;
  factIds?: string[];
  category: Evidence["category"];
  bonus?: boolean;
}

function makeEvidence(seed: EvidenceSeed): Evidence {
  const source = requireSource(seed.sourceId);
  return {
    id: seed.id,
    title: seed.title,
    description: seed.description,
    historicalDate: seed.historicalDate,
    sourceUrl: source.url,
    sourceTitle: source.title,
    sourceId: seed.sourceId,
    image: seed.image,
    imageAlt: seed.imageAlt,
    missionId: seed.missionId,
    factIds: seed.factIds ?? [],
    category: seed.category,
    bonus: seed.bonus === true,
  };
}

const curatedEvidence: Evidence[] = [
  // --- Mission 1: Taşların Hafızası -------------------------------------
  makeEvidence({
    id: "ev-facade",
    title: "Kesme taş cephe ve simetri",
    description:
      "Yapı orta doğrultulara göre simetrik planlanmıştır. Dışa bakan yüzler kesme taşla kaplanmış, üzeri kiremit kaplı kırma ahşap çatıyla örtülmüştür. Birinci kat pencereleri sivri kemerli, diğerleri dikdörtgen ya da kare açıklıklardır.",
    sourceId: "src-bina",
    missionId: "m1-taslar",
    factIds: ["fact-arch-symmetry", "fact-arch-facade", "fact-arch-windows"],
    category: "architecture",
  }),
  makeEvidence({
    id: "ev-portico",
    title: "Beş sivri kemerli revak",
    description:
      "Ana girişin önünde iki kat yüksekliğinde, beyaz mermer sütunlu ve stalâktit başlıklı beş sivri kemerli revak bulunur. Üzerinde kare açıklıklı kapalı balkon (kırmızı mermer dörtlü sütunlarla ayrılmış), onun üzerinde üstü açık teras yer alır.",
    sourceId: "src-bina",
    missionId: "m1-taslar",
    factIds: ["fact-arch-portico"],
    category: "architecture",
  }),
  makeEvidence({
    id: "ev-kemaleddin",
    title: "Mimar Kemaleddin'in son eseri",
    description:
      "Gazi İlk Muallim Mektebi Mimar Kemaleddin'in son eseridir ve I. Millî Mimarlık Dönemi'nin son örneklerinden biridir. Yapının temeli 8 Ağustos 1927 günü saat 17.00'de atılmıştır.",
    historicalDate: "1927",
    sourceId: "src-bina",
    image: "/collection/tarihi-bina-fotografi.jpg",
    imageAlt: "Gazi Üniversitesi arşivinden tarihî bina fotoğrafı",
    missionId: "m1-taslar",
    factIds: ["fact-1927-tasarim", "fact-1927-foundation"],
    category: "architecture",
  }),

  // --- Mission 2: Cumhuriyet'in Öğretmenleri ----------------------------
  makeEvidence({
    id: "ev-1926",
    title: "1926: Kurumun kuruluşu",
    description:
      "Orta Muallim Mektebi ve Terbiye Enstitüsü, Atatürk'ün talimatıyla 1926 yılında kuruldu ve ilk olarak Konya'da açıldı. Bu tarih, kurumun kuruluş yılıdır.",
    historicalDate: "1926",
    sourceId: "src-tarihce",
    missionId: "m2-ogretmenler",
    factIds: ["fact-1926-founding"],
    category: "institution",
  }),
  makeEvidence({
    id: "ev-1927",
    title: "8 Ağustos 1927, 17.00: Temel atma",
    description:
      "Bugünkü tarihî Rektörlük binasının temeli 8 Ağustos 1927 günü saat 17.00'de “Gazi Mustafa Kemal Paşa Muallim Mektebi” olarak atıldı.",
    historicalDate: "8 Ağustos 1927",
    sourceId: "src-bina",
    missionId: "m2-ogretmenler",
    factIds: ["fact-1927-foundation"],
    category: "architecture",
  }),
  makeEvidence({
    id: "ev-1930",
    title: "1930: Tarihî binada eğitim başladı",
    description:
      "Yapımı 1930'da tamamlanan tarihî binada eğitim, Ankara Gazi İlk ve Orta Muallim Mektebi adıyla 1930 yılında başladı. 1926 kuruluş, 1927 temel atma, 1930 eğitimin başlangıcıdır.",
    historicalDate: "1930",
    sourceId: "src-bina",
    missionId: "m2-ogretmenler",
    factIds: ["fact-1930-education"],
    category: "institution",
  }),

  // --- Mission 3: Gözlemevinin Sırrı ------------------------------------
  makeEvidence({
    id: "ev-observatory",
    title: "Kubbeli altıncı kat: gözlemevi",
    description:
      "Girişin üzerindeki orta bölümde gözlemevi (observatorium) olarak kullanılması düşünülen altıncı bir kat yer alır ve üzeri küçük bir kubbe ile örtülüdür.",
    sourceId: "src-bina",
    missionId: "m3-gozlemevi",
    factIds: ["fact-arch-observatory", "fact-arch-mass"],
    category: "architecture",
  }),
  makeEvidence({
    id: "ev-observatory-reason",
    title: "Neden hiç kullanılmadı?",
    description:
      "Gözlemevi, gerekli araçlarla donatılmadığı için hiçbir zaman kullanılmamıştır; resmî kaynak günümüzde de kullanılmadığını belirtir.",
    sourceId: "src-bina",
    missionId: "m3-gozlemevi",
    factIds: ["fact-arch-observatory"],
    category: "architecture",
  }),

  // --- Mission 4: Sanatın Doğuşu ----------------------------------------
  makeEvidence({
    id: "ev-art-dept-1932",
    title: "1932: Resim-İş Bölümü kuruldu",
    description:
      "Yurt dışı eğitimlerini tamamlayarak dönen Malik Aksel, Hayrullah Örs, Şinasi Barutçu, İsmail Hakkı Uludağ ve Mehmet Ali Atademir ile Türkiye'nin sanat eğitimcisi yetiştiren ilk kurumu olan Resim-İş Bölümü 1932'de kuruldu. Atölyeler Avrupa'dan getirtilen malzemelerle donatıldı.",
    historicalDate: "1932",
    sourceId: "src-muze",
    missionId: "m4-sanat",
    factIds: ["fact-1932-art-dept"],
    category: "art-education",
  }),
  makeEvidence({
    id: "ev-museum-1934",
    title: "1934: Müzecilik fikri doğdu",
    description:
      "İsmail Hakkı Tonguç'un girişimiyle eserlerin daimî sergilenmesi ve öğretimde kullanılması için mekân tahsis edildi. Enstitünün üst kat koridorlarında Ankara'nın ilk sanat müzesinin temelleri atıldı.",
    historicalDate: "1934",
    sourceId: "src-muze",
    missionId: "m4-sanat",
    factIds: ["fact-1934-museum-idea", "fact-1929-tonguc"],
    category: "museum",
  }),

  // --- Mission 5: 1937: Koleksiyonun Yolculuğu ---------------------------
  makeEvidence({
    id: "ev-1937-transfer",
    title: "1937: Ankara'dan İstanbul'a",
    description:
      "Atatürk'ün İstanbul'da bir Resim ve Heykel Müzesi kurulmasına ilişkin talimatıyla değerli eserler 1937 yılında İstanbul'a götürüldü. Güzel Sanatlar Akademisi Müdürü Leopold Levy bu sürece nezaret etti.",
    historicalDate: "1937",
    sourceId: "src-muze",
    missionId: "m5-yolculuk",
    factIds: ["fact-1937-transfer"],
    category: "museum",
  }),
  makeEvidence({
    id: "ev-1937-core",
    title: "İstanbul Resim ve Heykel Müzesi'nin çekirdeği",
    description:
      "Eserler, Leopold Levy'nin nezaretinde Dolmabahçe Sarayı'nın Veliaht Dairesi'ne yerleştirildi ve İstanbul Resim ve Heykel Müzesi'nin çekirdeğinin önemli bir kısmını oluşturdu.",
    historicalDate: "1937",
    sourceId: "src-muze",
    missionId: "m5-yolculuk",
    factIds: ["fact-1937-transfer"],
    category: "museum",
  }),

  // --- Bonus: belge niteliğinde ek kanıtlar -----------------------------
  makeEvidence({
    id: "ev-quote-ataturk",
    title: "Atatürk'ün müze sayfasında aktarılan sözü",
    description:
      "“Bir millet savaş meydanlarında ne kadar parlak zaferler elde ederse etsin o zaferlerin devamlı sonuç vermesi ancak irfan ordusuyla mümkündür.” Bu söz, Gazi Üniversitesi Resim ve Heykel Müzesi'nin resmî “Müze Hakkında” sayfasında Atatürk'e atfen aktarılmaktadır.",
    sourceId: "src-muze",
    missionId: "bonus",
    factIds: ["fact-ataturk-quote"],
    category: "ataturk",
    bonus: true,
  }),

  // --- Final: Yüz Yıllık Miras ------------------------------------------
  makeEvidence({
    id: "ev-final-archive",
    title: "Yüz yıllık miras: dijital arşiv defteri",
    description:
      "1926'daki kuruluştan 2026'daki yüzüncü yıla uzanan kurum mirası; tarihî bina, öğretmen yetiştirme geleneği, sanat eğitimi ve müze koleksiyonu belgeleriyle birlikte dijital arşiv defterine işlendi.",
    historicalDate: "1926–2026",
    sourceId: "src-tarihce",
    missionId: "m8-miras",
    factIds: ["fact-1926-founding", "fact-2026-centennial"],
    category: "institution",
  }),
];

// --- Mission 6: one evidence card per displayed artwork ----------------
const artworkEvidence: Evidence[] = collection.map((artwork) => {
  const source = {
    id: `src-artist-${artwork.id}`,
    url: artwork.artistPageUrl,
    title: artwork.artistPageTitle,
  };
  return {
    id: artwork.evidenceId,
    title: `${artwork.artist} — ${artwork.title}${artwork.year ? ` (${artwork.year})` : ""}`,
    description: `${artwork.technique}, ${artwork.dimensions}. ${
      artwork.year ? "" : "Resmî künyede yıl belirtilmemiştir. "
    }Eser, Gazi Üniversitesi Resim ve Heykel Müzesi koleksiyonundadır.`,
    historicalDate: artwork.year ?? undefined,
    sourceUrl: source.url,
    sourceTitle: source.title,
    sourceId: source.id,
    image: artwork.image,
    imageAlt: artwork.imageAlt,
    missionId: artwork.missionId ?? "m6-sanatcilar",
    factIds: [],
    category: "collection" as const,
    bonus: artwork.bonus ?? !artwork.core,
  };
});

export const evidenceList: Evidence[] = [...curatedEvidence, ...artworkEvidence];

const evidenceMap = new Map(evidenceList.map((item) => [item.id, item]));

export function getEvidenceItem(id: string): Evidence | undefined {
  return evidenceMap.get(id);
}

export const requiredEvidenceIds: string[] = evidenceList
  .filter((item) => !item.bonus)
  .map((item) => item.id);

export const bonusEvidenceIds: string[] = evidenceList
  .filter((item) => item.bonus)
  .map((item) => item.id);

export function isKnownEvidenceId(id: string): boolean {
  return evidenceMap.has(id);
}
