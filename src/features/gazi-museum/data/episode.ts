import type { EpisodeStop, EpisodeStopId, HistoricalFact } from "../types";
import { requireSource } from "./sources";

function makeFact(
  input: Omit<HistoricalFact, "sourceTitle" | "sourceUrl"> & { sourceId: string },
): HistoricalFact {
  const source = requireSource(input.sourceId);
  const { sourceId: _sourceId, ...rest } = input;
  void _sourceId;
  return {
    ...rest,
    sourceTitle: `${source.publisher} — ${source.title}`,
    sourceUrl: source.url,
  };
}

/** Opening card copy — verbatim from the brief. */
export const INTRO_COPY = {
  title: "TAŞLARIN HAFIZASI",
  subtitle: "1926'dan 2026'ya uzanan bir Cumhuriyet mirası.",
  paragraphs: [
    "1926 yılında Konya'da, orta dereceli okullara öğretmen yetiştirmek amacıyla Orta Muallim Mektebi açıldı.",
    "Cumhuriyet'in eğitim kadrolarını yetiştirmeyi hedefleyen bu kurum, sonraki yıllarda Ankara'ya taşındı. Bugün Gazi Üniversitesi'nin tarihî mirasının temelini oluşturan bu okul, zamanla gelişerek önemli bir eğitim kurumuna dönüştü.",
    "Şimdi bu yüz yıllık geçmişin izlerini takip edeceksin. İlk kuruluş yıllarından tarihî Rektörlük binasına, oradan sanat eğitiminin başlangıcına uzanan bir keşfe çık.",
  ],
  cta: "[ KEŞFE BAŞLA ]",
} as const;

/** Episode 1 metadata. */
export const EPISODE = {
  number: 1,
  id: "founding-1926",
  chapterLabel: "BÖLÜM 1 — BİR KURUMUN DOĞUŞU",
  title: "Bir Kurumun Doğuşu: 1926–1932",
  timelineSpan: "1926–1932",
} as const;

/**
 * Verified historical facts for Episode 1. Every statement shown in the
 * episode panels is registered here with an official gazi.edu.tr source.
 */
export const episodeFacts: HistoricalFact[] = [
  makeFact({
    id: "fact-1926-founding",
    year: "1926",
    title: "Orta Muallim Mektebi Konya'da açıldı",
    shortDescription:
      "Orta Muallim Mektebi 1926 yılında Konya'da açıldı. Kurumun temel amacı orta dereceli okullara öğretmen yetiştirmekti. İlk döneminde Türkçe bölümüyle eğitim hayatına başladı.",
    fullDescription:
      "Orta Muallim Mektebi 1926 yılında Konya'da açıldı. Kurumun temel amacı orta dereceli okullara öğretmen yetiştirmekti. İlk döneminde Türkçe bölümüyle eğitim hayatına başladı. Gazi Eğitim Fakültesi'nin resmî tarihçesine göre okul, 1926–27 öğretim yılında yalnızca Türkçe Bölümünden ibaret olarak Konya'da açıldı. Bu kurum, daha sonra Gazi Eğitim Fakültesi geleneğinin temelini oluşturdu.",
    sourceId: "src-gef-tarihce",
    confidence: "verified",
  }),
  makeFact({
    id: "fact-founding-role-wording",
    year: "1926",
    title: "Kuruluşta Atatürk'ün talimatı ve Mustafa Necati'nin rolü",
    shortDescription:
      "Resmî sayfalar kuruluş sürecindeki vurguları farklı kurar; oyun tek bir 'kurucu' adı belirlemez.",
    fullDescription:
      "Gazi Üniversitesi'nin resmî Tarihçe sayfası kurumu 1926'da Atatürk'ün talimatıyla açılan bir kurum olarak anlatır. Resmî “Binamızın Tarihi” sayfası ise kuruluş ve temel atma sürecinde dönemin Millî Eğitim Bakanı Mustafa Necati'nin rolüne de değinir. İki resmî anlatım arasındaki bu vurgu farkı nedeniyle oyun tek bir kişiyi 'kurucu' ilan etmez; Atatürk'ün talimatını ve Mustafa Necati'nin rolünü birlikte, kaynaklarına bağlı kalarak aktarır.",
    sourceId: "src-bina",
    confidence: "needs-review",
  }),
  makeFact({
    id: "fact-1927-1928-ankara",
    year: "1927–1928",
    title: "Ankara'ya geçiş ve Pedagoji Bölümü",
    shortDescription:
      "Orta Muallim Mektebi 1927–1928 öğretim yılında Ankara'ya taşındı. Aynı öğretim yılında Pedagoji Bölümü açıldı. Böylece kurumun öğretmen yetiştirme yapısı genişlemeye başladı.",
    fullDescription:
      "Orta Muallim Mektebi 1927–1928 öğretim yılında Ankara'ya taşındı. Aynı öğretim yılında Pedagoji Bölümü açıldı. Böylece kurumun öğretmen yetiştirme yapısı genişlemeye başladı. Gazi Eğitim Fakültesi Eğitim Bilimleri Bölümü'nün resmî tarihçesine göre 1927–28 öğretim yılında Ankara'ya taşınan okulda aynı yıl Pedagoji Bölümü açıldı; bu bölüme ilk öğretmen okulu mezunları, ilkokul öğretmenleri ve lise mezunları kabul ediliyordu.",
    sourceId: "src-gef-tarihce",
    confidence: "verified",
  }),
  makeFact({
    id: "fact-1927-foundation",
    year: "1927",
    title: "Tarihî binanın temeli atıldı (8 Ağustos 1927)",
    shortDescription:
      "Bugün Gazi Üniversitesi Rektörlük binası olarak kullanılan yapının temeli 8 Ağustos 1927 günü saat 17.00'de atıldı. Yapı, Mimar Kemaleddin'in son eserlerinden biridir.",
    fullDescription:
      "Bugün Gazi Üniversitesi Rektörlük binası olarak kullanılan yapının temeli 8 Ağustos 1927 günü saat 17.00'de atıldı. Yapı, Mimar Kemaleddin'in son eserlerinden biridir. Resmî “Binamızın Tarihi” sayfasına göre bina, I. Millî Mimarlık Dönemi'nin son örneklerinden biridir; orta doğrultuya göre simetrik planlanmıştır.",
    sourceId: "src-bina",
    confidence: "verified",
  }),
  makeFact({
    id: "fact-kemaleddin",
    year: "1927",
    title: "Mimar Kemaleddin",
    shortDescription:
      "Mimar Kemaleddin, I. Millî Mimarlık Dönemi'nin önde gelen mimarlarındandır. Tarihî bina onun son eserlerinden biridir.",
    fullDescription:
      "Mimar Kemaleddin, I. Millî Mimarlık Dönemi'nin önde gelen mimarlarındandır. Bugün Gazi Üniversitesi Rektörlük binası olarak kullanılan tarihî yapı, onun son eserlerinden biridir. Oyun bu yapıyı Mimar Kemaleddin'in eseri olarak, resmî “Binamızın Tarihi” sayfasına dayanarak anar; mimar hakkında kaynakta yer almayan ayrıntılı biyografik iddialar üretmez.",
    sourceId: "src-bina",
    confidence: "verified",
  }),
  makeFact({
    id: "fact-building-symmetry",
    year: "1927",
    title: "Simetrik plan ve kütle düzeni",
    shortDescription:
      "Yapı orta doğrultuya göre simetrik planlanmıştır. Orta bölüm ön ve arka yüzlerde dışarı taşırılmıştır.",
    fullDescription:
      "Resmî “Binamızın Tarihi” metnine göre yapı, orta doğrultuya göre simetrik planlanmıştır. Orta bölüm ön ve arka yüzlerde yüzeyden dışarı taşırılmış; arka köşelerdeki çıkıntılar beşik çatılarla kule görünümü kazanmıştır. Yan bölümler bodrum katla birlikte dört, orta bölüm beş katlıdır; girişin üzerindeki orta bölümde gözlemevi olarak düşünülen altıncı bir kat daha bulunur.",
    sourceId: "src-bina",
    confidence: "verified",
  }),
  makeFact({
    id: "fact-building-arches",
    year: "1927",
    title: "Sivri kemerli revak ve kapalı balkon",
    shortDescription:
      "Giriş cephesinde beş sivri kemerli mermer revak, üst kısmında kare açıklıklı kapalı balkon ve üstü açık teras yer alır.",
    fullDescription:
      "Resmî “Binamızın Tarihi” metnine göre binanın giriş cephesinde beş sivri kemerli mermer revak bulunur. Üst kısmında kare açıklıklı kapalı balkon ve üstü açık teras yer alır. Sahnedeki 3B revak kemerleri, bu tarife dayanan temsilî bir dijital rekonstrüksiyondur.",
    sourceId: "src-bina",
    confidence: "verified",
  }),
  makeFact({
    id: "fact-building-stone",
    year: "1927",
    title: "Kesme taş cephe",
    shortDescription:
      "Dışa bakan yüzler kesme taşla kaplanmıştır; yapı I. Millî Mimarlık Dönemi'nin son örneklerinden biridir.",
    fullDescription:
      "Resmî “Binamızın Tarihi” metnine göre dışa bakan yüzler kesme taşla kaplanmıştır. Yapı, Mimar Kemaleddin'in son eserlerinden biri ve I. Millî Mimarlık Dönemi'nin son örneklerinden biri olarak tanımlanır. Taş blok dizilimi, derz aralıkları ve renk tonları oyundaki temsilî dijital rekonstrüksiyonda yorum içerir.",
    sourceId: "src-bina",
    confidence: "verified",
  }),
  makeFact({
    id: "fact-1930-service",
    year: "1930",
    title: "Yeni hizmet binası",
    shortDescription:
      "Bugün Rektörlük binası olarak kullanılan yapı 1930 yılında hizmete girdi.",
    fullDescription:
      "Bugün Rektörlük binası olarak kullanılan yapı 1930 yılında hizmete girdi. Resmî “Binamızın Tarihi” sayfasına göre 1930'da Ankara'da tarihî binada eğitim başladı (Ankara Gazi İlk ve Orta Muallim Mektebi).",
    sourceId: "src-bina",
    confidence: "verified",
  }),
  makeFact({
    id: "fact-1932-art",
    year: "1932",
    title: "Resim-İş Eğitimi Anabilim Dalı",
    shortDescription:
      "Resim-İş Eğitimi Anabilim Dalı 1932 yılında eğitim-öğretime başladı. Böylece kurumun sanat eğitimi alanındaki gelişimi de önemli bir aşamaya ulaştı.",
    fullDescription:
      "Resim-İş Eğitimi Anabilim Dalı 1932 yılında eğitim-öğretime başladı. Böylece kurumun sanat eğitimi alanındaki gelişimi de önemli bir aşamaya ulaştı. Resmî Gazi Eğitim Fakültesi Güzel Sanatlar Eğitimi Bölümü tanıtım sayfası, Resim-İş Eğitimi Anabilim Dalının 1932'de eğitim-öğretime başladığını belirtir.",
    sourceId: "src-gef-resimis",
    confidence: "verified",
  }),
  makeFact({
    id: "fact-1932-art-founders",
    year: "1932",
    title: "Resim-İş Bölümünün kurucu kadrosu",
    shortDescription:
      "Resmî müze sayfasına göre Resim-İş Bölümü 1932'de Malik Aksel, Hayrullah Örs, Şinasi Barutçu, İsmail Hakkı Uludağ ve Mehmet Ali Atademir ile kuruldu.",
    fullDescription:
      "Gazi Üniversitesi Resim ve Heykel Müzesi'nin resmî “Müze Hakkında” sayfasına göre Resim-İş Bölümü 1932 yılında Malik Aksel, Hayrullah Örs, Şinasi Barutçu, İsmail Hakkı Uludağ ve Mehmet Ali Atademir ile kuruldu. Bu oyun tarihî kişileri konuşturmaz; adları yalnızca kaynaklı bilgi olarak anar.",
    sourceId: "src-muze",
    confidence: "verified",
  }),
  makeFact({
    id: "fact-1982-university",
    year: "1982",
    title: "Gazi Üniversitesi adı (1982)",
    shortDescription:
      "Kurumun kökleri 1926'ya dayanır; “Gazi Üniversitesi” adı ve üniversite statüsü 1982'de kazanılmıştır.",
    fullDescription:
      "1926'da Konya'da Orta Muallim Mektebi olarak açılan kurumun tarihsel kökleri ile 1982'de Gazi Üniversitesi kimliğini ve üniversite statüsünü kazanması ayrı tarihsel aşamalardır. Gazi Üniversitesi'nin resmî Tarihçe sayfası 1982 yılını “Gazi Üniversitesi” adının kazanıldığı tarih olarak verir. Bu oyun 1926'yı bugünkü yapısıyla bir üniversitenin kuruluşu olarak anlatmaz.",
    sourceId: "src-tarihce",
    confidence: "verified",
  }),
];

const factMap = new Map(episodeFacts.map((fact) => [fact.id, fact]));

export function getFact(id: string): HistoricalFact | undefined {
  return factMap.get(id);
}

export function requireFact(id: string): HistoricalFact {
  const fact = factMap.get(id);
  if (!fact) {
    throw new Error(`Unknown historical fact: ${id}`);
  }
  return fact;
}

/** Episode 1 stops, in route order. Copy matches the brief verbatim. */
export const EPISODE_STOPS: EpisodeStop[] = [
  {
    id: "stop-1926-founding",
    order: 1,
    hotspotId: "hs-stop-1926",
    evidenceId: "ev-stop-1926",
    evidenceLabel: "KANIT 1/4 — 1926 Kuruluş",
    year: "1926",
    title: "1926 — Orta Muallim Mektebi",
    hudTitle: "1926 — Kuruluşun İzleri",
    hudDescription: "İlk tarihî belgeyi bul ve incele.",
    blocks: [
      {
        heading: "1926 — Orta Muallim Mektebi",
        text: "Orta Muallim Mektebi 1926 yılında Konya'da açıldı. Kurumun temel amacı orta dereceli okullara öğretmen yetiştirmekti. İlk döneminde Türkçe bölümüyle eğitim hayatına başladı.",
      },
    ],
    extraNote: "Bu kurum, daha sonra Gazi Eğitim Fakültesi geleneğinin temelini oluşturdu.",
    notes: [
      "Resmî sayfalar kuruluş sürecindeki vurguları farklı kurar: Gazi Üniversitesi Tarihi sayfası Atatürk'ün talimatını öne çıkarırken Binamızın Tarihi sayfası dönemin Millî Eğitim Bakanı Mustafa Necati'nin rolüne de değinir. Bu oyun tek bir “kurucu” adı belirlemez.",
      "Orta Muallim Mektebi 1927–1928 öğretim yılında Ankara'ya taşındı; aynı yıl Pedagoji Bölümü açıldı. Bu geçiş, Konya'daki kuruluşun ardından öğretmen yetiştirme yapısının genişlediği ilk adımdı.",
      "Kurumun kökleri 1926'ya dayanır; “Gazi Üniversitesi” adı ve üniversite statüsü ise 1982'de kazanılmıştır.",
    ],
    factIds: ["fact-1926-founding", "fact-1927-1928-ankara", "fact-founding-role-wording", "fact-1982-university"],
    sourceIds: ["src-gef-tarihce", "src-tarihce", "src-bina"],
    zone: "exterior",
    visual: "archive-table",
    guidanceWaypoints: [],
  },
  {
    id: "stop-1927-ankara",
    order: 2,
    hotspotId: "hs-stop-1927-ankara",
    evidenceId: "ev-stop-1927-ankara",
    evidenceLabel: "KANIT 2/4 — Mimari Miras",
    year: "8 Ağustos 1927",
    title: "8 Ağustos 1927 — Tarihî Binanın Temeli",
    hudTitle: "1927 — Tarihî Binanın Temeli",
    hudDescription: "Beş kemerli revakı ve tarihî cephenin ayrıntılarını keşfet.",
    blocks: [
      {
        heading: "8 Ağustos 1927 — Tarihî Binanın Temeli",
        text: "Bugün Gazi Üniversitesi Rektörlük binası olarak kullanılan yapının temeli 8 Ağustos 1927 günü saat 17.00'de atıldı. Yapı, Mimar Kemaleddin'in son eserlerinden biridir.",
      },
    ],
    notes: [
      "Sahnedeki 3B bina, resmî “Binamızın Tarihi” metnindeki kütle ve cephe tarifine dayanan temsilî bir dijital rekonstrüksiyondur; rölöve ölçüsü ve bezeme detayları yorum içerir.",
    ],
    factIds: [
      "fact-1927-foundation",
      "fact-kemaleddin",
      "fact-building-symmetry",
      "fact-building-arches",
      "fact-building-stone",
    ],
    sourceIds: ["src-bina"],
    zone: "exterior",
    visual: "foundation-plan",
    guidanceWaypoints: [],
  },
  {
    id: "stop-1927-foundation",
    order: 3,
    hotspotId: "hs-stop-1927-foundation",
    evidenceId: "ev-stop-1927-foundation",
    evidenceLabel: "KANIT 3/4 — Eğitim Yeni Binada",
    year: "1930",
    title: "1930 — Eğitim Tarihî Binada Başlıyor",
    hudTitle: "1930 — Yeni Hizmet Binası",
    hudDescription: "Okulun eğitim faaliyetlerini yeni binada sürdürdüğü dönemi incele.",
    blocks: [
      {
        heading: "1930 — Yeni Hizmet Binası",
        text: "Binanın yapımı 1930 yılında tamamlandı ve okul eğitim faaliyetlerini yeni yerinde sürdürmeye başladı. Yapı, Cumhuriyet döneminin öğretmen yetiştirme hedeflerinin mimari bir simgesine dönüştü.",
      },
    ],
    notes: [
      "Dış mekândan görülen 1930 yapısı, tarihî Rektörlük binasının bugünkü 3B temsilidir; sahnedeki iç mekânlar ise dönem planının tıpkısı değil, temsili sergi alanlarıdır.",
    ],
    factIds: ["fact-1930-service"],
    sourceIds: ["src-bina"],
    zone: "exterior",
    visual: "service-building",
    guidanceWaypoints: [],
  },
  {
    id: "stop-1930-1932",
    order: 4,
    hotspotId: "hs-stop-1930-1932",
    evidenceId: "ev-stop-1930-1932",
    evidenceLabel: "KANIT 4/4 — Sanat Eğitimi",
    year: "1932",
    title: "1932 — Sanat Eğitiminin Gelişimi",
    hudTitle: "1932 — Resim-İş Eğitimi",
    hudDescription: "Temsilî sergi alanında sanat eğitiminin başlangıcını ve koleksiyonu keşfet.",
    blocks: [
      {
        heading: "1932 — Resim-İş Eğitimi",
        text: "1932 yılında Resim-İş Bölümü kuruldu. Bu gelişme, öğretmen yetiştirme geleneğine sanat eğitimi alanını da ekledi. Böylece Gazi'nin eğitim tarihi sanatla da zenginleşti.",
      },
    ],
    notes: [
      "İç mekân; gerçek tarihî oda organizasyonunun belgesi değil, koleksiyonu ve tarihî bilgileri göstermek için tasarlanmış temsilî dijital canlandırmadır.",
      "Resmî müze sayfasına göre Resim-İş Bölümü 1932'de Malik Aksel, Hayrullah Örs, Şinasi Barutçu, İsmail Hakkı Uludağ ve Mehmet Ali Atademir ile kuruldu.",
    ],
    factIds: ["fact-1932-art", "fact-1932-art-founders"],
    sourceIds: ["src-gef-resimis", "src-muze"],
    zone: "lobby",
    visual: "interior-exhibits",
    guidanceWaypoints: [
      { x: 0, z: 15.0 },
      { x: 0, z: 11.4 },
      { x: 0, z: 8.6 },
      { x: 0, z: 6.4 },
    ],
  },
];

export const STOP_EVIDENCE_IDS: string[] = EPISODE_STOPS.map((stop) => stop.evidenceId);

const stopMap = new Map(EPISODE_STOPS.map((stop) => [stop.id, stop]));
const stopByHotspot = new Map(EPISODE_STOPS.map((stop) => [stop.hotspotId, stop]));
const stopByEvidence = new Map(EPISODE_STOPS.map((stop) => [stop.evidenceId, stop]));

export function getStop(id: EpisodeStopId | string): EpisodeStop | undefined {
  return stopMap.get(id as EpisodeStopId);
}

export function getStopByHotspot(hotspotId: string): EpisodeStop | undefined {
  return stopByHotspot.get(hotspotId);
}

export function getStopByEvidence(evidenceId: string): EpisodeStop | undefined {
  return stopByEvidence.get(evidenceId);
}

/** Architecture features explored at stop 3 (all backed by fact-building-*). */
export const ARCHITECTURE_FEATURES = [
  {
    id: "symmetry",
    title: "Simetri",
    text: "Plan, orta doğrultuya göre simetriktir; orta bölüm ön ve arka yüzde dışarı taşar.",
    factId: "fact-building-symmetry",
  },
  {
    id: "arches",
    title: "Kemerler",
    text: "Giriş cephesinde beş sivri kemerli mermer revak, üstte kapalı balkon ve açık teras bulunur.",
    factId: "fact-building-arches",
  },
  {
    id: "stone",
    title: "Taş Cephe",
    text: "Dışa bakan yüzler kesme taşla kaplanmıştır; yapı I. Millî Mimarlık Dönemi'nin son örneklerindendir.",
    factId: "fact-building-stone",
  },
] as const;

/** Chapter-end archive notebook copy — verbatim from the brief. */
export const CHAPTER_SUMMARY = {
  title: "İlk Altı Yılın Hikâyesi Tamamlandı",
  text: "1926'da Konya'da başlayan öğretmen yetiştirme yolculuğu, Ankara'da gelişerek tarihî binayla ve yeni eğitim alanlarıyla büyüdü. Bugün Gazi Üniversitesi'nin kurumsal mirası bu tarihsel birikime dayanıyor.",
  reward: "GAZİ'NİN KÖKLERİ — BÖLÜM TAMAMLANDI",
  nextChapterLabel: "BÖLÜM 2 — YAKINDA",
  nextChapterTitle: "Kilitli",
  nextChapterText: "İkinci bölüm henüz hazırlanmadı. Bu kart, sonraki keşif için kilitli kalacak.",
  distinctionNote:
    "1926'da Konya'da açılan Orta Muallim Mektebi kurumun kökünü oluşturur; “Gazi Üniversitesi” adı ve üniversite statüsü ise 1982'de kazanılmıştır.",
  sourceNote:
    "Tarihî bilgiler Gazi Üniversitesi Tarihi, Binamızın Tarihi, Müze Hakkında, Eğitim Bilimleri Bölümü Tarihçesi ve Resim-İş Eğitimi tanıtım sayfalarına dayanır.",
} as const;

/** Evidence label lookup for archive/timeline cards. */
export function getEvidenceLabel(evidenceId: string): string {
  const stop = stopByEvidence.get(evidenceId);
  return stop ? stop.evidenceLabel : evidenceId;
}
