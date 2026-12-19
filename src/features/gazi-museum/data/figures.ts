import type { HistoricalFigure } from "../types";
import { requireSource } from "./sources";

function makeFigure(
  input: Omit<HistoricalFigure, "sourceUrl" | "sourceTitle" | "verificationStatus"> & {
    verificationStatus?: HistoricalFigure["verificationStatus"];
  },
): HistoricalFigure {
  const source = requireSource(input.sourceId);
  return {
    ...input,
    sourceUrl: source.url,
    sourceTitle: source.title,
    verificationStatus: input.verificationStatus ?? "verified",
  };
}

/**
 * Documentary figure cards. Historical people are never given invented
 * dialogue; each card only repeats statements taken from the official pages.
 */
export const historicalFigures: HistoricalFigure[] = [
  makeFigure({
    id: "fig-ataturk",
    name: "Gazi Mustafa Kemal Atatürk",
    role: "Kuruluşun talimatını veren devlet adamı",
    description:
      "Orta Muallim Mektebi ve Terbiye Enstitüsü onun talimatıyla 1926'da kuruldu. 1937'de İstanbul'da bir Resim ve Heykel Müzesi kurulmasına ilişkin talimatı da resmî müze tarihçesinde kayıtlıdır. Müze sayfasında kendisine atfen aktarılan söz şudur: “Bir millet savaş meydanlarında ne kadar parlak zaferler elde ederse etsin o zaferlerin devamlı sonuç vermesi ancak irfan ordusuyla mümkündür.”",
    sourceId: "src-muze",
    relatedEvidenceIds: [
      "ev-1926",
      "ev-1927",
      "ev-1937-transfer",
      "ev-quote-ataturk",
    ],
  }),
  makeFigure({
    id: "fig-kemaleddin",
    name: "Mimar Kemaleddin",
    role: "Tarihî binanın mimarı",
    description:
      "Gazi İlk Muallim Mektebi olarak anılan tarihî binanın mimarıdır. Resmî kaynak bu yapıyı Mimar Kemaleddin'in son eseri ve I. Millî Mimarlık Dönemi'nin son örneklerinden biri olarak tanımlar. Sütunları taşıyıcı niteliklerinden çok yüzeylerdeki keskin hatları yumuşatıcı görsel özellikleri için kullandığı belirtilir.",
    sourceId: "src-bina",
    relatedEvidenceIds: ["ev-kemaleddin", "ev-portico"],
  }),
  makeFigure({
    id: "fig-tonguc",
    name: "İsmail Hakkı Tonguç",
    role: "Müdür (1929) ve müzecilik fikrinin öncüsü",
    description:
      "1929'da Orta Muallim Mektebi ve Terbiye Enstitüsü Müdürlüğüne atandı. 1934'te eserlerin daimî sergilenmesi ve öğretimde yararlanılması için bir mekân tahsis edilmesi gerekliliğini gündeme getirdi. Adı daha sonra 1979'da açılan Tonguç Müzesi'ne verildi.",
    sourceId: "src-muze",
    relatedEvidenceIds: ["ev-museum-1934", "ev-1929-tonguc"],
  }),
  makeFigure({
    id: "fig-malik",
    name: "Malik Aksel",
    role: "Resim-İş Bölümünün kurucularından",
    description:
      "1932'de yurt dışı eğitimini tamamlayarak dönen grup içinde Resim-İş Bölümünün kurucuları arasında yer aldı. Enstitü binasında Osmanlı Devleti'nin son dönemine ait eserler, değerli eşyalar ve belgeler buldu; bu bulgular müze fikrinin gelişiminde etkili oldu. Koleksiyonda Bayram Hazırlığı (1939) ve Portre (1943) adlı eserleri sergilenmektedir.",
    sourceId: "src-muze",
    relatedEvidenceIds: ["ev-art-dept-1932", "ev-art-malik-bayram-hazirligi"],
  }),
  makeFigure({
    id: "fig-levy",
    name: "Leopold Levy",
    role: "Güzel Sanatlar Akademisi Müdürü",
    description:
      "1937'de eserlerin İstanbul'a götürülmesinde ve Dolmabahçe Sarayı Veliaht Dairesi'ne yerleştirilmesinde nezaret etmiştir. Resmî kaynak, İstanbul Resim ve Heykel Müzesi'nin çekirdeğinin önemli bir kısmının bu eserlerle oluştuğunu belirtir.",
    sourceId: "src-muze",
    relatedEvidenceIds: ["ev-1937-transfer", "ev-1937-core"],
  }),
  makeFigure({
    id: "fig-telli",
    name: "Hidayet Telli",
    role: "Tonguç Müzesi'nin öncüsü (1979)",
    description:
      "Eski fotoğraflar, fotoğraf makineleri, tablolar ve grafik eserlerin bir araya getirilmesiyle 1979'da açılan Tonguç Müzesi'ne dönemin hocaları arasında önderlik etti.",
    sourceId: "src-muze",
    relatedEvidenceIds: [],
  }),
  makeFigure({
    id: "fig-resat-genc",
    name: "Reşat Genç ve ekibi",
    role: "Müzenin bugünkü yerine taşınması (1989–1990)",
    description:
      "Gazi Eğitim Fakültesi Dekanı Prof. Dr. Reşat Genç ile Yüksel Bingöl, Hulusi Sezer ve Söbütay Özer'in önderliğinde Rektörlük binasının bodrumundaki depolar onarılarak müze bugünkü yerine taşındı.",
    sourceId: "src-muze",
    relatedEvidenceIds: ["ev-1989-museum"],
  }),
  makeFigure({
    id: "fig-sobutay-ozer",
    name: "Söbütay Özer",
    role: "2007 açılışının öncüsü",
    description:
      "2 Mart 2007'de 750 metrekarelik sergileme alanıyla açılan müzenin açılışında Turan Erol Retrospektif Sergisi ile birlikte öncülük etti. 1989–1990'daki taşınma ekibinde de yer almıştır.",
    sourceId: "src-muze",
    relatedEvidenceIds: ["ev-2007-reopen"],
  }),
];

const figureMap = new Map(historicalFigures.map((figure) => [figure.id, figure]));

export function getFigure(id: string): HistoricalFigure | undefined {
  return figureMap.get(id);
}
