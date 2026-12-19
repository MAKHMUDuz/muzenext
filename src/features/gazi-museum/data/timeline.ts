import type { TimelineEvent } from "../types";
import { requireSource } from "./sources";

function makeEvent(
  input: Omit<TimelineEvent, "sourceUrl" | "sourceTitle" | "verificationStatus"> & {
    verificationStatus?: TimelineEvent["verificationStatus"];
  },
): TimelineEvent {
  const source = requireSource(input.sourceId);
  return {
    ...input,
    sourceUrl: source.url,
    sourceTitle: source.title,
    verificationStatus: input.verificationStatus ?? "verified",
  };
}

/**
 * Chronology assembled from the official Gazi University pages. The
 * "sortYear" value is a sortable decimal where the fractional part encodes the
 * month/day so 8 August 1927 sorts cleanly between 1926 and 1930.
 */
export const timelineEvents: TimelineEvent[] = [
  makeEvent({
    id: "tl-1926",
    year: "1926",
    sortYear: 1926,
    title: "Kurumun kuruluşu",
    description:
      "Orta Muallim Mektebi ve Terbiye Enstitüsü, Atatürk'ün talimatıyla 1926'da kuruldu ve ilk olarak Konya'da açıldı.",
    detail:
      "1926, kurumun kuruluş yılıdır; Ankara'daki tarihî binanın temeli ise bir yıl sonra atılmıştır.",
    sourceId: "src-tarihce",
    category: "institution",
    orderingPrompt: "Kurumun kuruluşu (Konya)",
  }),
  makeEvent({
    id: "tl-1927-temel",
    year: "8 Ağustos 1927",
    sortYear: 1927.61,
    title: "Tarihî binanın temeli atıldı",
    description:
      "Bugün Rektörlük Binası olarak kullanılan yapının temeli, 8 Ağustos 1927 günü saat 17.00'de “Gazi Mustafa Kemal Paşa Muallim Mektebi” olarak atıldı.",
    detail: "Yapının mimarı Mimar Kemaleddin'dir; özgün projenin zemin kat planı 1927 tarihlidir.",
    sourceId: "src-bina",
    category: "architecture",
    orderingPrompt: "Tarihî binanın temeli (saat 17.00)",
  }),
  makeEvent({
    id: "tl-1927-tasarim",
    year: "1927",
    sortYear: 1927.93,
    title: "Mimar Kemaleddin'in son eseri",
    description:
      "Gazi İlk Muallim Mektebi, Mimar Kemaleddin'in son eseridir ve I. Millî Mimarlık Dönemi'nin son örneklerinden biridir.",
    sourceId: "src-bina",
    category: "architecture",
  }),
  makeEvent({
    id: "tl-1929-ad",
    year: "1929",
    sortYear: 1929,
    title: "Ad değişikliği",
    description:
      "Kurumun adı “Gazi Orta Muallim Mektebi ve Terbiye Enstitüsü” olarak değiştirildi; İsmail Hakkı Tonguç müdürlüğe atandı.",
    sourceId: "src-tarihce",
    category: "institution",
  }),
  makeEvent({
    id: "tl-1930",
    year: "1930",
    sortYear: 1930,
    title: "Tarihî binada eğitim başladı",
    description:
      "Yapımı tamamlanan tarihî binada 1930 yılında Ankara Gazi İlk ve Orta Muallim Mektebi adıyla eğitime başlandı.",
    detail:
      "Kuruluş 1926, temel atma 1927, bu binada eğitimin başlaması 1930'dur. Üç tarih birbirinden farklıdır.",
    sourceId: "src-bina",
    category: "institution",
    orderingPrompt: "Tarihî binada eğitimin başlaması",
  }),
  makeEvent({
    id: "tl-1932",
    year: "1932",
    sortYear: 1932,
    title: "Resim-İş Bölümü kuruldu",
    description:
      "Yurt dışı eğitimini tamamlayarak dönen Malik Aksel, Hayrullah Örs, Şinasi Barutçu, İsmail Hakkı Uludağ ve Mehmet Ali Atademir ile Türkiye'nin sanat eğitimcisi yetiştiren ilk kurumu olan Resim-İş Bölümü kuruldu.",
    detail: "Atölyeler, Avrupa'dan getirtilen malzemelerle donatıldı.",
    sourceId: "src-muze",
    category: "art-education",
    orderingPrompt: "Resim-İş Bölümünün kuruluşu",
  }),
  makeEvent({
    id: "tl-1934",
    year: "1934",
    sortYear: 1934,
    title: "Müzecilik fikri kurumsallaştı",
    description:
      "İsmail Hakkı Tonguç'un girişimiyle eserlerin daimî sergilenmesi için mekân tahsis edildi; üst kat koridorlarında Ankara'nın ilk sanat müzesinin temelleri atıldı.",
    sourceId: "src-muze",
    category: "museum",
  }),
  makeEvent({
    id: "tl-1937",
    year: "1937",
    sortYear: 1937,
    title: "Koleksiyonun İstanbul yolculuğu",
    description:
      "Atatürk'ün İstanbul'da bir Resim ve Heykel Müzesi kurulmasına ilişkin talimatıyla değerli eserler 1937'de İstanbul'a götürüldü; Leopold Levy'nin nezaretinde Dolmabahçe Sarayı Veliaht Dairesi'ne yerleştirildi.",
    sourceId: "src-muze",
    category: "museum",
    orderingPrompt: "Eserlerin İstanbul'a götürülmesi",
  }),
  makeEvent({
    id: "tl-1976",
    year: "1976",
    sortYear: 1976,
    title: "Gazi Eğitim Enstitüsü",
    description: "Kurum 1976 yılında “Gazi Eğitim Enstitüsü” adını aldı.",
    sourceId: "src-tarihce",
    category: "institution",
  }),
  makeEvent({
    id: "tl-1979",
    year: "1979",
    sortYear: 1979,
    title: "Tonguç Müzesi açıldı",
    description:
      "Eski fotoğraflar, fotoğraf makineleri, tablolar ve grafik eserler bir araya getirilerek Hidayet Telli önderliğinde “Tonguç Müzesi” açıldı.",
    sourceId: "src-muze",
    category: "museum",
  }),
  makeEvent({
    id: "tl-1982",
    year: "1982",
    sortYear: 1982,
    title: "Gazi Üniversitesi",
    description: "Kurum 1982 yılında Gazi Üniversitesi kimliğine kavuştu.",
    sourceId: "src-tarihce",
    category: "institution",
  }),
  makeEvent({
    id: "tl-1984",
    year: "1984",
    sortYear: 1984.72,
    title: "Tarihî yapı Rektörlük Binası oldu",
    description:
      "Kültür ve Turizm Bakanlığı Taşınmaz Kültür ve Tabiat Varlıkları Yüksek Kurulu'nun 25.09.1984 tarih ve 408 sayılı kararıyla yapının Rektörlük binası olarak kullanılması uygun görüldü.",
    sourceId: "src-bina",
    category: "architecture",
  }),
  makeEvent({
    id: "tl-1989",
    year: "1989–1990",
    sortYear: 1989,
    title: "Müze bugünkü yerine taşındı",
    description:
      "Reşat Genç, Yüksel Bingöl, Hulusi Sezer ve Söbütay Özer'in önderliğinde Rektörlük binasının bodrumundaki depolar onarılarak müze bugünkü yerine taşındı; “Gazi Resim ve Heykel Müzesi” adıyla açıldı.",
    sourceId: "src-muze",
    category: "museum",
  }),
  makeEvent({
    id: "tl-2007",
    year: "2 Mart 2007",
    sortYear: 2007.17,
    title: "750 metrekarelik müze açılışı",
    description:
      "Üniversitenin 80. yıl kutlamaları kapsamında müze, 750 metrekarelik sergileme alanıyla ve Turan Erol Retrospektif Sergisi ile açıldı.",
    sourceId: "src-muze",
    category: "museum",
  }),
  makeEvent({
    id: "tl-2021",
    year: "25 Kasım 2021",
    sortYear: 2021.9,
    title: "Müze yeniden açıldı",
    description:
      "Kasım 2020'de alanların yeniden tahsisi ve yapılan düzenlemelerin ardından müze, üniversitenin 95. yılında 25 Kasım 2021'de yeniden açıldı.",
    sourceId: "src-muze",
    category: "museum",
  }),
  makeEvent({
    id: "tl-2026",
    year: "2026",
    sortYear: 2026,
    title: "Yüzüncü yıl",
    description:
      "1926'daki kuruluşundan 2026'ya uzanan yüz yıllık kurum mirası; bu oyunun dijital arşiv defterinin de konusudur.",
    sourceId: "src-tarihce",
    category: "institution",
  }),
];

const timelineMap = new Map(timelineEvents.map((event) => [event.id, event]));

export function getTimelineEvent(id: string): TimelineEvent | undefined {
  return timelineMap.get(id);
}

/**
 * Five milestone events used by the ordering mini-game, deliberately returned
 * in a scrambled (non-chronological) display order.
 */
export const timelineGameEventIds = [
  "tl-1930",
  "tl-1926",
  "tl-1937",
  "tl-1927-temel",
  "tl-1932",
] as const;

export const timelineGameEvents: TimelineEvent[] = timelineGameEventIds.map((id) => {
  const event = timelineMap.get(id);
  if (!event) {
    throw new Error(`Unknown timeline game event: ${id}`);
  }
  return event;
});

/** Chronological order of the mini-game events (oldest first). */
export const timelineGameCorrectOrder: string[] = [...timelineGameEvents]
  .sort((a, b) => a.sortYear - b.sortYear)
  .map((event) => event.id);
