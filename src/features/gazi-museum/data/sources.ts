import type { HistoricalSource } from "../types";

export const ACCESSED_AT = "16 Aralık 2026";

/**
 * Official sources used across the game. Every historical fact and evidence
 * item in the data layer points back to one of these records (or to the
 * official artist page listed in the source arrays below).
 */
export const sources: HistoricalSource[] = [
  {
    id: "src-tarihce",
    title: "Gazi Üniversitesi Tarihi",
    publisher: "Gazi Üniversitesi",
    url: "https://gazi.edu.tr/view/page/169255/tarihce",
    accessedAt: ACCESSED_AT,
    note: "Kurumun 1926, 1929, 1976 ve 1982 tarihli ad ve statü değişiklikleri.",
  },
  {
    id: "src-bina",
    title: "Binamızın Tarihi",
    publisher: "Gazi Üniversitesi",
    url: "https://gazi.edu.tr/view/page/219/binamizin-tarihi",
    accessedAt: ACCESSED_AT,
    note: "Tarihî Rektörlük binasının mimarisi, temel atma tarihi, kat organizasyonu ve gözlemevi.",
  },
  {
    id: "src-muze",
    title: "Müze Hakkında",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292552/muze-hakkinda",
    accessedAt: ACCESSED_AT,
    note: "Resim-İş Bölümünün kuruluşu, 1934 ve 1937 gelişmeleri, 1979 Tonguç Müzesi ve 1989–1990 taşınması.",
  },
  {
    id: "src-koleksiyon",
    title: "Müze Koleksiyonu",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292558/muze-koleksiyonu",
    accessedAt: ACCESSED_AT,
    note: "Koleksiyonda yer alan sanatçıların resmî listesi (I. ve II. Bölüm).",
  },
  {
    id: "src-katalog",
    title: "Gazi Üniversitesi Resim ve Heykel Müzesi Koleksiyonu 2023",
    publisher: "Gazi Üniversitesi (ISBN 978-975-507-319-4)",
    url: "https://webupload.gazi.edu.tr/upload/1159/2023/6/5/c1c88008-c9b7-4aae-bc26-8989470d39a9-gurhm-koleksiyon-kutuphane.pdf",
    accessedAt: ACCESSED_AT,
    note: "369 sayfalık resmî koleksiyon kataloğu; eser künyeleri ve müze tarihçesi.",
  },
  {
    id: "src-gef-tarihce",
    title: "Eğitim Bilimleri Bölümü Tarihçesi",
    publisher: "Gazi Eğitim Fakültesi",
    url: "https://gef-egitimbilimleri.gazi.edu.tr/view/page/290179/tarihce",
    accessedAt: ACCESSED_AT,
    note: "Orta Muallim Mektebi'nin 1926–27'de Konya'da Türkçe Bölümüyle açılışı, 1927–28'de Ankara'ya taşınması ve Pedagoji Bölümünün açılışı.",
  },
  {
    id: "src-gef-resimis",
    title: "Resim-İş Eğitimi Tanıtımı",
    publisher: "Gazi Eğitim Fakültesi — Güzel Sanatlar Eğitimi Bölümü",
    url: "https://gef-guzelsanatlar-resimis.gazi.edu.tr/view/page/15898",
    accessedAt: ACCESSED_AT,
    note: "Resim-İş Eğitimi Anabilim Dalının 1932'de eğitim-öğretime başlaması.",
  },
  {
    id: "src-ydyo",
    title: "Yabancı Diller Yüksekokulu Tarihçesi",
    publisher: "Gazi Üniversitesi Yabancı Diller Yüksekokulu",
    url: "https://ydyo.gazi.edu.tr/view/page/2826",
    accessedAt: ACCESSED_AT,
    note: "Kurumun tarihçesine ilişkin karşılaştırma amacıyla incelenen resmî sayfa.",
  },
];

/** Official artist pages on the museum site (one per displayed artwork). */
export const artistPageSources: HistoricalSource[] = [
  {
    id: "src-artist-kemaleddin",
    title: "Mimar Kemaleddin — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292852/mimar-kemaleddin",
    accessedAt: ACCESSED_AT,
  },
  {
    id: "src-artist-halil",
    title: "Halil Paşa — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292851/halil-pasa",
    accessedAt: ACCESSED_AT,
  },
  {
    id: "src-artist-feyhaman",
    title: "Feyhaman Duran — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292856/feyhaman-duran",
    accessedAt: ACCESSED_AT,
  },
  {
    id: "src-artist-namik",
    title: "Namık İsmail — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292857/namik-ismail",
    accessedAt: ACCESSED_AT,
  },
  {
    id: "src-artist-sururi",
    title: "Sururi Taylan — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292858/sururi-taylan",
    accessedAt: ACCESSED_AT,
  },
  {
    id: "src-artist-cevat",
    title: "Cevat Erkul — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292859/cevat-erkul",
    accessedAt: ACCESSED_AT,
  },
  {
    id: "src-artist-esref",
    title: "Eşref Üren — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292860/esref-uren",
    accessedAt: ACCESSED_AT,
  },
  {
    id: "src-artist-malik",
    title: "Malik Aksel — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292861/malik-aksel",
    accessedAt: ACCESSED_AT,
  },
  {
    id: "src-artist-refik",
    title: "Refik Epikman — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292862/refik-epikman",
    accessedAt: ACCESSED_AT,
  },
  {
    id: "src-artist-turan",
    title: "Turan Erol — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/293128/turan-erol",
    accessedAt: ACCESSED_AT,
  },
  {
    id: "src-artist-eren",
    title: "Eren Eyüboğlu — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292869/eren-eyuboglu",
    accessedAt: ACCESSED_AT,
  },
  {
    id: "src-artist-zeki",
    title: "Zeki Faik İzer — Resim ve Heykel Müzesi",
    publisher: "Gazi Üniversitesi Resim ve Heykel Müzesi",
    url: "https://resimheykelm.gazi.edu.tr/view/page/292865/zeki-faik-izer",
    accessedAt: ACCESSED_AT,
  },
];

export const allSources: HistoricalSource[] = [...sources, ...artistPageSources];

const sourceMap = new Map(allSources.map((source) => [source.id, source]));

export function getSource(id: string): HistoricalSource | undefined {
  return sourceMap.get(id);
}

export function requireSource(id: string): HistoricalSource {
  const source = sourceMap.get(id);
  if (!source) {
    throw new Error(`Unknown historical source: ${id}`);
  }
  return source;
}
