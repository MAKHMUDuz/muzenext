import type { ArchitectureFeature } from "../types";
import { requireSource } from "./sources";

function makeFeature(
  input: Omit<ArchitectureFeature, "sourceUrl" | "sourceTitle" | "verificationStatus"> & {
    verificationStatus?: ArchitectureFeature["verificationStatus"];
  },
): ArchitectureFeature {
  const source = requireSource(input.sourceId);
  return {
    ...input,
    sourceUrl: source.url,
    sourceTitle: source.title,
    verificationStatus: input.verificationStatus ?? "verified",
  };
}

const RECONSTRUCTION_NOTE =
  "3B model, resmî metindeki kütle ve cephe tarifine dayanan dijital bir rekonstrüksiyondur; rölöve ölçüsü, süsleme detayları ve malzeme tonları yorum içerir.";

export const architectureFeatures: ArchitectureFeature[] = [
  makeFeature({
    id: "arch-symmetry",
    title: "Simetrik plan ve taşırılmış orta bölüm",
    description:
      "Yapı orta doğrultulara göre simetrik planlanmıştır. Orta bölüm ön ve arka yüzlerde taşırılmış; arka köşelerdeki çıkıntılar beşik çatılarla kule görünümü kazanmıştır.",
    sourceId: "src-bina",
    reconstructed: true,
    reconstructionNote: RECONSTRUCTION_NOTE,
  }),
  makeFeature({
    id: "arch-mass",
    title: "Yan bölümler dört, orta bölüm beş katlı",
    description:
      "Yan bölümler bodrum katla birlikte dört kata, orta bölüm beş kata sahiptir. Girişin üzerindeki orta bölümde gözlemevi olarak düşünülen altıncı bir kat daha bulunur.",
    sourceId: "src-bina",
    reconstructed: true,
    reconstructionNote: RECONSTRUCTION_NOTE,
  }),
  makeFeature({
    id: "arch-facade",
    title: "Kesme taş cephe, geniş saçaklar, kiremit çatı",
    description:
      "Dışa bakan yüzler kesme taşla kaplanmış, üzeri kiremit kaplı kırma ahşap çatıyla örtülmüştür. Bodrum kat, zemin kat döşemesi seviyesinden geçen sürekli taş kuşakla ayrılır; pencereler girinti yapan düşey panolara açılmıştır.",
    sourceId: "src-bina",
    reconstructed: true,
    reconstructionNote: RECONSTRUCTION_NOTE,
  }),
  makeFeature({
    id: "arch-windows",
    title: "Sivri kemerli birinci kat pencereleri",
    description:
      "Birinci kat pencereleri sivri kemerlerle geçilmiş; diğer kat pencereleri büyük dikdörtgen ya da kare açıklıklar olarak biçimlendirilmiştir.",
    sourceId: "src-bina",
    reconstructed: true,
    reconstructionNote: RECONSTRUCTION_NOTE,
  }),
  makeFeature({
    id: "arch-portico",
    title: "Beş sivri kemerli giriş revakı",
    description:
      "Ana girişin önünde iki kat yüksekliğinde, beyaz mermer sütunlarla taşınan beş sivri kemerli yüksek bir revak bulunur; sütun başlıkları stalâktitlidir. Üzerinde kare açıklıklı kapalı balkon, onun üzerinde de üstü açık teras yer alır. Kapalı balkonun açıklıkları kırmızı mermerden dörtlü sütunlarla ayrılmıştır.",
    sourceId: "src-bina",
    reconstructed: true,
    reconstructionNote: RECONSTRUCTION_NOTE,
  }),
  makeFeature({
    id: "arch-balcony",
    title: "Kapalı balkon ve üstü açık teras",
    description:
      "Revakın üzerinde kare açıklıklarla belirlenmiş kapalı bir balkon, onun üzerinde de üstü açık bir teras bulunur. Mimar Kemaleddin sütunları taşıyıcı niteliklerinden çok yüzeylerdeki keskin hatları yumuşatıcı görsel özellikleri için kullanmıştır.",
    sourceId: "src-bina",
    reconstructed: true,
    reconstructionNote: RECONSTRUCTION_NOTE,
  }),
  makeFeature({
    id: "arch-observatory",
    title: "Kubbeli gözlemevi",
    description:
      "Gözlemevi olarak kullanılması düşünülen altıncı katın üzeri küçük bir kubbe ile örtülmüştür. Gerekli araçlarla donatılmadığı için hiçbir zaman kullanılmamıştır.",
    sourceId: "src-bina",
    reconstructed: true,
    reconstructionNote: RECONSTRUCTION_NOTE,
  }),
  makeFeature({
    id: "arch-interior",
    title: "Tarihî kullanım: derslikler, atölyeler, salon",
    description:
      "Tarihî kullanımda zemin katta önde büyük derslikler, arkada üç yemekhane, yan kanatlarda laboratuvarlar; girişin karşısında iki kat yüksekliğinde balkonlu ve sahneli büyük toplantı salonu (bugün Mimar Kemaleddin Salonu); birinci katta kitaplık, resim ve müzik atölyeleri yer alıyordu. Diğer katlarda yatakhaneler, bodrumda ısı merkezi, mutfak ve çamaşırhane bulunuyordu.",
    sourceId: "src-bina",
    reconstructed: true,
    reconstructionNote:
      "Oyundaki kapalı sergi mekânı birebir güncel iç mekân değildir; koleksiyonu göstermek üzere tasarlanmış temsilî bir sergi alanıdır. Tarihî oda organizasyonu yalnızca bilgi panellerinde anlatılır.",
  }),
  makeFeature({
    id: "arch-current",
    title: "Bugünkü kullanım",
    description:
      "Yapı 1984'ten beri Rektörlük makamı, ofisler, Gazi Eğitim Fakültesi Dekanlığı ve laboratuvarlarına ev sahipliği yapar. Müze, avluların kuzeydoğusundaki bölümün sol tarafında yer alır.",
    sourceId: "src-bina",
    reconstructed: false,
  }),
];

const architectureMap = new Map(architectureFeatures.map((feature) => [feature.id, feature]));

export function getArchitectureFeature(id: string): ArchitectureFeature | undefined {
  return architectureMap.get(id);
}
