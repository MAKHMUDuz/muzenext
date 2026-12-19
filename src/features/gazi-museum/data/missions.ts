import type { MissionDefinition, MissionObjective } from "../types";
import { artworkHotspotId, collection } from "./collection";

function artworkObjective(artworkId: string): MissionObjective {
  const artwork = collection.find((item) => item.id === artworkId);
  if (!artwork) {
    throw new Error(`Unknown artwork for mission objective: ${artworkId}`);
  }
  return {
    id: `obj-${artwork.evidenceId}`,
    label: `${artwork.artist} — ${artwork.title}${artwork.year ? ` (${artwork.year})` : ""}`,
    evidenceId: artwork.evidenceId,
    hotspotId: artworkHotspotId(artwork.id),
  };
}

export const missions: MissionDefinition[] = [
  {
    id: "m1-taslar",
    order: 1,
    chapter: "Bölüm I",
    title: "Taşların Hafızası",
    subtitle: "Cephedeki izleri oku",
    description:
      "Tarihî Rektörlük binasının dış cephesini incele: simetriyi, kesme taşı, beş sivri kemerli revakı ve Mimar Kemaleddin'in son eserini belgele.",
    historicDates: "1927–1930",
    objectives: [
      {
        id: "obj-facade",
        label: "Cephenin simetrisini ve kesme taş işçiliğini gözlemle",
        evidenceId: "ev-facade",
        hotspotId: "hs-facade",
      },
      {
        id: "obj-portico",
        label: "Beş sivri kemerli revakı incele",
        evidenceId: "ev-portico",
        hotspotId: "hs-portico",
      },
      {
        id: "obj-kemaleddin",
        label: "Mimar Kemaleddin panelini ve tarihî fotoğrafı incele",
        evidenceId: "ev-kemaleddin",
        hotspotId: "hs-kemaleddin",
      },
    ],
    requiredEvidence: ["ev-facade", "ev-portico", "ev-kemaleddin"],
    reward: {
      id: "badge-tas-ustasi",
      name: "Taş Ustası",
      description: "Cephenin dilini okuyan miras araştırmacısı.",
    },
  },
  {
    id: "m2-ogretmenler",
    order: 2,
    chapter: "Bölüm II",
    title: "Cumhuriyet'in Öğretmenleri",
    subtitle: "Tarihleri doğru sıraya diz",
    description:
      "Kuruluş, temel atma ve eğitimin başlangıcını birbirine karıştırma. Avludaki tarih taşında olayları kronolojik sıraya yerleştir.",
    historicDates: "1926 · 1927 · 1930",
    objectives: [
      {
        id: "obj-1926",
        label: "1926: Kurumun kuruluşunu doğru sıraya yerleştir",
        evidenceId: "ev-1926",
        hotspotId: "hs-timeline",
      },
      {
        id: "obj-1927",
        label: "8 Ağustos 1927: Temel atmayı doğru sıraya yerleştir",
        evidenceId: "ev-1927",
        hotspotId: "hs-timeline",
      },
      {
        id: "obj-1930",
        label: "1930: Tarihî binada eğitimin başlangıcını doğru sıraya yerleştir",
        evidenceId: "ev-1930",
        hotspotId: "hs-timeline",
      },
    ],
    requiredEvidence: ["ev-1926", "ev-1927", "ev-1930"],
    reward: {
      id: "badge-cumhuriyet-ogretmeni",
      name: "Cumhuriyet Öğretmeni",
      description: "Kuruluşun kronolojisini doğru okuyan tanık.",
    },
  },
  {
    id: "m3-gozlemevi",
    order: 3,
    chapter: "Bölüm III",
    title: "Gözlemevinin Sırrı",
    subtitle: "Kubbeye bak",
    description:
      "Girişin üzerindeki kubbeli altıncı kat gözlemevi olarak düşünülmüştü. Dürbün istasyonundan kubbeye bak, sırrını öğren ve neden hiç kullanılmadığını yanıtla.",
    historicDates: "1927 tasarımı · 2015 kaydı",
    objectives: [
      {
        id: "obj-observatory",
        label: "Gözlemevi istasyonundan kubbeye bak",
        evidenceId: "ev-observatory",
        hotspotId: "hs-observatory",
      },
      {
        id: "obj-observatory-reason",
        label: "Gözlemevinin neden hiç kullanılmadığını doğru yanıtla",
        evidenceId: "ev-observatory-reason",
        hotspotId: "hs-observatory",
      },
    ],
    requiredEvidence: ["ev-observatory", "ev-observatory-reason"],
    reward: {
      id: "badge-gokyuzu-tanigi",
      name: "Gökyüzü Tanığı",
      description: "Kubbenin altındaki boş gözlemevinin hikâyesini bilen araştırmacı.",
    },
  },
  {
    id: "m4-sanat",
    order: 4,
    chapter: "Bölüm IV",
    title: "Sanatın Doğuşu",
    subtitle: "Atölyeden müzeye",
    description:
      "Resim-İş Bölümünün kuruluşuna ve enstitü koridorlarında doğan müzecilik fikrine tanıklık et.",
    historicDates: "1932 · 1934",
    objectives: [
      {
        id: "obj-atelier",
        label: "Atölye masasındaki 1932 kaydını incele",
        evidenceId: "ev-art-dept-1932",
        hotspotId: "hs-atelier",
      },
      {
        id: "obj-1934",
        label: "1934 sergi vitrinini incele",
        evidenceId: "ev-museum-1934",
        hotspotId: "hs-case-1934",
      },
    ],
    requiredEvidence: ["ev-art-dept-1932", "ev-museum-1934"],
    reward: {
      id: "badge-atolyenin-oncusu",
      name: "Atölyenin Öncüsü",
      description: "Sanat eğitiminin doğuşunu belgeleyen tanık.",
    },
  },
  {
    id: "m5-yolculuk",
    order: 5,
    chapter: "Bölüm V",
    title: "1937: Koleksiyonun Yolculuğu",
    subtitle: "Ankara'dan İstanbul'a",
    description:
      "Eserlerin Atatürk'ün talimatıyla Ankara'dan İstanbul'a yaptığı tarihî yolculuğu haritada izini sürerek belgele.",
    historicDates: "1937",
    objectives: [
      {
        id: "obj-route",
        label: "1937 yolculuğunu haritada çiz",
        evidenceId: "ev-1937-transfer",
        hotspotId: "hs-route",
      },
      {
        id: "obj-route-core",
        label: "Eserlerin yerleştirildiği yeri ve müzeye katkısını doğrula",
        evidenceId: "ev-1937-core",
        hotspotId: "hs-route",
      },
    ],
    requiredEvidence: ["ev-1937-transfer", "ev-1937-core"],
    reward: {
      id: "badge-yolun-tanigi",
      name: "Yolun Tanığı",
      description: "1937 sevkiyatının güzergâhını ve sonucunu bilen araştırmacı.",
    },
  },
  {
    id: "m6-sanatcilar",
    order: 6,
    chapter: "Bölüm VI",
    title: "Gazi'nin Sanatçıları",
    subtitle: "Gerçek koleksiyonda iz sür",
    description:
      "Sergi salonundaki gerçek Gazi koleksiyonu eserlerini tek tek incele; her eserin künyesini ve gözlem notunu kaydet.",
    historicDates: "Koleksiyon",
    objectives: [
      artworkObjective("malik-bayram-hazirligi"),
      artworkObjective("feyhaman-meyveler"),
      artworkObjective("kemaleddin-ankara-muallim-mektebi"),
      artworkObjective("halil-alemdagi"),
      artworkObjective("sururi-bayram-toreni"),
      artworkObjective("namik-portre"),
      artworkObjective("cevat-bogazda-sabah"),
      artworkObjective("esref-nuzhet-portresi"),
      artworkObjective("eren-bursa-kaplicalari"),
      artworkObjective("refik-soyut-kompozisyon"),
      artworkObjective("turan-kenar-mahalle"),
      artworkObjective("zeki-cami-sandallar"),
    ],
    requiredEvidence: collection
      .filter((artwork) => artwork.core)
      .map((artwork) => artwork.evidenceId),
    reward: {
      id: "badge-koleksiyon-bekcisi",
      name: "Koleksiyonun Bekçisi",
      description: "Gazi koleksiyonunun gerçek eserlerini künyeleriyle tanıyan ziyaretçi.",
    },
  },
  {
    id: "m7-ataturk",
    order: 7,
    chapter: "Bölüm VII",
    title: "Atatürk'ün İzinde",
    subtitle: "Portreler ve büst",
    description:
      "Sergi salonunun giriş duvarında Atatürk'ü konu alan eserler sergilenir. Gravür, kara kalem, sayısal baskı ve fiberdöküm büstü tek tek incele.",
    historicDates: "1973 · 1984 · 2005 · 2010 · 2013",
    objectives: [
      artworkObjective("mustafa-aslier-biz-ve-ataturk"),
      artworkObjective("sukru-erturk-ataturk-portresi"),
      artworkObjective("atanas-karacoban-ataturk"),
      artworkObjective("namik-kemal-sarikavak-kultur-ve-ataturk"),
      artworkObjective("mustafa-tomekce-ataturk-bustu"),
    ],
    requiredEvidence: [
      "ev-ataturk-aslier",
      "ev-ataturk-erturk",
      "ev-ataturk-karacoban",
      "ev-ataturk-sarikavak",
      "ev-ataturk-bust",
    ],
    reward: {
      id: "badge-ataturk-izi",
      name: "Atatürk'ün İzi",
      description: "Koleksiyondaki Atatürk eserlerini keşfeden araştırmacı.",
    },
  },
  {
    id: "m8-miras",
    order: 8,
    chapter: "Final",
    title: "Yüz Yıllık Miras",
    subtitle: "Dijital tarihî arşiv defteri",
    description:
      "Topladığın kanıtları lobideki arşiv masasında birleştir; 1926'dan 2026'ya uzanan Gazi mirasının dijital defterini tamamla.",
    historicDates: "1926 → 2026",
    objectives: [
      {
        id: "obj-final",
        label: "Arşiv defterini tamamla (önceki yedi bölüm tamamlanmalı)",
        evidenceId: "ev-final-archive",
        hotspotId: "hs-archive",
      },
    ],
    requiredEvidence: ["ev-final-archive"],
    reward: {
      id: "badge-gazinin-hafizasi",
      name: "Gazi'nin Hafızası",
      description: "1926'dan 2026'ya uzanan mirası dijital arşivde birleştiren araştırmacı.",
    },
    final: true,
  },
];

const missionMap = new Map(missions.map((mission) => [mission.id, mission]));

export function getMission(id: string): MissionDefinition | undefined {
  return missionMap.get(id);
}

export const regularMissions: MissionDefinition[] = missions.filter((mission) => !mission.final);
export const finalMission: MissionDefinition = missions[missions.length - 1];
