import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { collection, getArtworkPlacement, artworkHotspotId } from "../data/collection";
import {
  ARCHITECTURE_FEATURES,
  CHAPTER_SUMMARY,
  EPISODE,
  EPISODE_STOPS,
  INTRO_COPY,
  STOP_EVIDENCE_IDS,
  episodeFacts,
  getStopByEvidence,
  getStopByHotspot,
  requireFact,
} from "../data/episode";
import { allHotspots, getHotspot, staticHotspots } from "../data/hotspots";
import { allSources, getSource, sources } from "../data/sources";
import { WORLD, getZoneAt } from "../data/world";

const publicDir = path.resolve(process.cwd(), "public");

const BRIEF_SOURCE_URLS = [
  "https://gazi.edu.tr/view/page/169255/tarihce",
  "https://gazi.edu.tr/view/page/219/binamizin-tarihi",
  "https://gef-egitimbilimleri.gazi.edu.tr/view/page/290179/tarihce",
  "https://gef-guzelsanatlar-resimis.gazi.edu.tr/view/page/15898",
  "https://ydyo.gazi.edu.tr/view/page/2826",
];

function isOfficialGaziHost(hostname: string): boolean {
  return hostname === "gazi.edu.tr" || hostname.endsWith(".gazi.edu.tr");
}

describe("official sources", () => {
  it("has unique ids and https URLs hosted on gazi.edu.tr", () => {
    const ids = allSources.map((source) => source.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const source of allSources) {
      const url = new URL(source.url);
      expect(url.protocol, source.id).toBe("https:");
      expect(isOfficialGaziHost(url.hostname), `${source.id} → ${url.hostname}`).toBe(true);
      expect(source.title.length).toBeGreaterThan(3);
      expect(source.publisher.length).toBeGreaterThan(2);
    }
  });

  it("contains all five brief source URLs and three supporting official pages", () => {
    expect(sources).toHaveLength(8);
    const urls = sources.map((source) => source.url);
    for (const url of BRIEF_SOURCE_URLS) {
      expect(urls).toContain(url);
    }
    expect(getSource("src-gef-tarihce")).toBeDefined();
    expect(getSource("src-gef-resimis")).toBeDefined();
    expect(getSource("src-ydyo")).toBeDefined();
    expect(getSource("src-tarihce")?.url).toBe(BRIEF_SOURCE_URLS[0]);
    expect(getSource("src-bina")?.url).toBe(BRIEF_SOURCE_URLS[1]);
    expect(getSource("src-gef-tarihce")?.url).toBe(BRIEF_SOURCE_URLS[2]);
    expect(getSource("src-gef-resimis")?.url).toBe(BRIEF_SOURCE_URLS[3]);
    expect(getSource("src-ydyo")?.url).toBe(BRIEF_SOURCE_URLS[4]);
  });
});

describe("episode facts", () => {
  it("follows the HistoricalFact contract with unique ids and official sources", () => {
    const ids = new Set<string>();
    for (const fact of episodeFacts) {
      expect(ids.has(fact.id), fact.id).toBe(false);
      ids.add(fact.id);
      expect(fact.year.length).toBeGreaterThan(0);
      expect(fact.title.length).toBeGreaterThan(2);
      expect(fact.shortDescription.length).toBeGreaterThan(20);
      expect(fact.fullDescription.length).toBeGreaterThan(40);
      expect(["verified", "needs-review"]).toContain(fact.confidence);
      expect(fact.sourceTitle.length).toBeGreaterThan(3);
      const url = new URL(fact.sourceUrl);
      expect(url.protocol).toBe("https:");
      expect(isOfficialGaziHost(url.hostname), fact.id).toBe(true);
      expect(fact.sourceTitle).not.toBe(fact.sourceUrl);
      expect(fact.sourceTitle.length).toBeGreaterThan(3);
    }
  });

  it("keeps the 1926 / 1927 / 1930 / 1932 / 1982 distinctions explicit", () => {
    const founding = requireFact("fact-1926-founding");
    expect(founding.year).toBe("1926");
    expect(founding.sourceTitle).toContain("Tarihçe");
    expect(founding.fullDescription).toContain("Konya");
    expect(founding.fullDescription).toContain("1926");

    const ankara = requireFact("fact-1927-1928-ankara");
    expect(ankara.year).toBe("1927–1928");
    expect(ankara.fullDescription).toContain("Ankara");
    expect(ankara.fullDescription).toContain("Pedagoji Bölümü");

    const foundation = requireFact("fact-1927-foundation");
    expect(foundation.year).toBe("1927");
    expect(foundation.fullDescription).toContain("8 Ağustos 1927");
    expect(foundation.fullDescription).toContain("17.00");
    expect(foundation.fullDescription).toContain("Mimar Kemaleddin'in son eserlerinden biri");

    const service = requireFact("fact-1930-service");
    expect(service.fullDescription).toContain("1930");

    const art = requireFact("fact-1932-art");
    expect(art.fullDescription).toContain("1932");
    expect(art.fullDescription).toContain("Resim-İş");

    const university = requireFact("fact-1982-university");
    expect(university.year).toBe("1982");
    expect(university.fullDescription).toContain("1926");
    expect(university.fullDescription).toContain("1982");
  });

  it("flags the official wording difference about the founding instead of naming one founder", () => {
    const wording = requireFact("fact-founding-role-wording");
    expect(wording.confidence).toBe("needs-review");
    expect(wording.fullDescription).toContain("Mustafa Necati");
    expect(wording.fullDescription).toContain("Atatürk");
    expect(wording.fullDescription).toContain("tek bir kişiyi 'kurucu' ilan etmez");
  });

  it("backs every architecture feature with a verified fact", () => {
    expect(ARCHITECTURE_FEATURES.map((feature) => feature.id)).toEqual([
      "symmetry",
      "arches",
      "stone",
    ]);
    for (const feature of ARCHITECTURE_FEATURES) {
      const fact = requireFact(feature.factId);
      expect(fact.confidence).toBe("verified");
      expect(fact.year).toBe("1927");
    }
  });
});

describe("Episode 1 stops and copy", () => {
  it("uses the exact opening title, subtitle, paragraphs and CTA", () => {
    expect(EPISODE.number).toBe(1);
    expect(EPISODE.chapterLabel).toBe("BÖLÜM 1 — BİR KURUMUN DOĞUŞU");
    expect(INTRO_COPY.title).toBe("TAŞLARIN HAFIZASI");
    expect(INTRO_COPY.subtitle).toBe("1926'dan 2026'ya uzanan bir Cumhuriyet mirası.");
    expect(INTRO_COPY.cta).toBe("[ KEŞFE BAŞLA ]");
    expect(INTRO_COPY.paragraphs).toHaveLength(3);
    expect(INTRO_COPY.paragraphs[0]).toContain("1926 yılında Konya'da");
    expect(INTRO_COPY.paragraphs[2]).toContain("tarihî Rektörlük binasına");
  });

  it("defines four ordered evidence stops with exact labels and copy", () => {
    expect(EPISODE_STOPS.map((stop) => stop.order)).toEqual([1, 2, 3, 4]);
    expect(EPISODE_STOPS.map((stop) => stop.evidenceLabel)).toEqual([
      "KANIT 1/4 — 1926 Kuruluş",
      "KANIT 2/4 — Mimari Miras",
      "KANIT 3/4 — Eğitim Yeni Binada",
      "KANIT 4/4 — Sanat Eğitimi",
    ]);
    expect(EPISODE_STOPS.map((stop) => stop.id)).toEqual([
      "stop-1926-founding",
      "stop-1927-ankara",
      "stop-1927-foundation",
      "stop-1930-1932",
    ]);
    expect(STOP_EVIDENCE_IDS).toEqual([
      "ev-stop-1926",
      "ev-stop-1927-ankara",
      "ev-stop-1927-foundation",
      "ev-stop-1930-1932",
    ]);
    expect(EPISODE_STOPS.map((stop) => stop.visual)).toEqual([
      "archive-table",
      "foundation-plan",
      "service-building",
      "interior-exhibits",
    ]);
  });

  it("presents the four early dates in story order and keeps Ankara as sourced context", () => {
    const [founding, foundation, service, art] = EPISODE_STOPS;
    expect(founding.title).toBe("1926 — Orta Muallim Mektebi");
    expect(founding.blocks[0].text).toBe(
      "Orta Muallim Mektebi 1926 yılında Konya'da açıldı. Kurumun temel amacı orta dereceli okullara öğretmen yetiştirmekti. İlk döneminde Türkçe bölümüyle eğitim hayatına başladı.",
    );
    expect(founding.extraNote).toBe(
      "Bu kurum, daha sonra Gazi Eğitim Fakültesi geleneğinin temelini oluşturdu.",
    );
    expect(founding.notes.join(" ")).toContain("1927–1928 öğretim yılında Ankara'ya taşındı");

    expect(foundation.title).toBe("8 Ağustos 1927 — Tarihî Binanın Temeli");
    expect(foundation.blocks[0].text).toBe(
      "Bugün Gazi Üniversitesi Rektörlük binası olarak kullanılan yapının temeli 8 Ağustos 1927 günü saat 17.00'de atıldı. Yapı, Mimar Kemaleddin'in son eserlerinden biridir.",
    );

    expect(service.title).toBe("1930 — Eğitim Tarihî Binada Başlıyor");
    expect(service.blocks[0].heading).toBe("1930 — Yeni Hizmet Binası");
    expect(service.blocks[0].text).toBe(
      "Binanın yapımı 1930 yılında tamamlandı ve okul eğitim faaliyetlerini yeni yerinde sürdürmeye başladı. Yapı, Cumhuriyet döneminin öğretmen yetiştirme hedeflerinin mimari bir simgesine dönüştü.",
    );
    expect(art.title).toBe("1932 — Sanat Eğitiminin Gelişimi");
    expect(art.blocks[0].heading).toBe("1932 — Resim-İş Eğitimi");
    expect(art.blocks[0].text).toBe(
      "1932 yılında Resim-İş Bölümü kuruldu. Bu gelişme, öğretmen yetiştirme geleneğine sanat eğitimi alanını da ekledi. Böylece Gazi'nin eğitim tarihi sanatla da zenginleşti.",
    );
  });

  it("every stop references existing facts and official sources", () => {
    const factIds = new Set(episodeFacts.map((fact) => fact.id));
    const seenEvidence = new Set<string>();
    for (const stop of EPISODE_STOPS) {
      expect(seenEvidence.has(stop.evidenceId), stop.id).toBe(false);
      seenEvidence.add(stop.evidenceId);
      expect(stop.hudTitle.length).toBeGreaterThan(4);
      expect(stop.hudDescription.length).toBeGreaterThan(10);
      expect(stop.notes.length).toBeGreaterThan(0);
      expect(stop.factIds.length).toBeGreaterThan(0);
      expect(stop.sourceIds.length).toBeGreaterThan(0);
      for (const factId of stop.factIds) {
        expect(factIds.has(factId), `${stop.id} → ${factId}`).toBe(true);
      }
      for (const sourceId of stop.sourceIds) {
        expect(getSource(sourceId), `${stop.id} → ${sourceId}`).toBeDefined();
      }
      expect(getStopByEvidence(stop.evidenceId)?.id).toBe(stop.id);
      expect(getStopByHotspot(stop.hotspotId)?.id).toBe(stop.id);
    }
  });

  it("labels the fourth stop's interior as a representative digital recreation", () => {
    const art = EPISODE_STOPS[3];
    expect(art.notes.join(" ")).toContain("temsilî dijital canlandırma");
    expect(art.zone).toBe("lobby");
    expect(art.guidanceWaypoints.length).toBeGreaterThan(0);
  });

  it("contains the exact chapter-end notebook copy and locked next chapter", () => {
    expect(CHAPTER_SUMMARY.title).toBe("İlk Altı Yılın Hikâyesi Tamamlandı");
    expect(CHAPTER_SUMMARY.text).toBe(
      "1926'da Konya'da başlayan öğretmen yetiştirme yolculuğu, Ankara'da gelişerek tarihî binayla ve yeni eğitim alanlarıyla büyüdü. Bugün Gazi Üniversitesi'nin kurumsal mirası bu tarihsel birikime dayanıyor.",
    );
    expect(CHAPTER_SUMMARY.reward).toBe("GAZİ'NİN KÖKLERİ — BÖLÜM TAMAMLANDI");
    expect(CHAPTER_SUMMARY.nextChapterLabel).toBe("BÖLÜM 2 — YAKINDA");
    expect(CHAPTER_SUMMARY.nextChapterTitle).toBe("Kilitli");
    expect(CHAPTER_SUMMARY.distinctionNote).toContain("1926");
    expect(CHAPTER_SUMMARY.distinctionNote).toContain("1982");
  });
});

describe("collection", () => {
  it("contains 20 real Gazi museum works with complete metadata and image files", () => {
    expect(collection).toHaveLength(20);
    const ids = new Set<string>();
    const images = new Set<string>();
    const evidenceIds = new Set<string>();
    for (const artwork of collection) {
      expect(ids.has(artwork.id), artwork.id).toBe(false);
      ids.add(artwork.id);
      expect(images.has(artwork.image), artwork.image).toBe(false);
      images.add(artwork.image);
      expect(evidenceIds.has(artwork.evidenceId), artwork.evidenceId).toBe(false);
      evidenceIds.add(artwork.evidenceId);
      expect(artwork.artist.length).toBeGreaterThan(2);
      expect(artwork.title.length).toBeGreaterThan(1);
      expect(artwork.technique.length).toBeGreaterThan(3);
      expect(artwork.dimensions.length).toBeGreaterThan(2);
      expect(artwork.aspect).toBeGreaterThan(0.3);
      expect(artwork.aspect).toBeLessThan(4);
      expect(artwork.catalogueNote.length).toBeGreaterThan(10);
      expect(artwork.observationPrompt.length).toBeGreaterThan(10);
      expect(artwork.image.startsWith("/collection/")).toBe(true);
      expect(new URL(artwork.artistPageUrl).hostname).toMatch(/(^|\.)gazi\.edu\.tr$/);
      expect(fs.existsSync(path.join(publicDir, artwork.image)), artwork.image).toBe(true);
    }
    const slots = collection.map((artwork) => `${artwork.slot.wall}-${artwork.slot.index}`);
    expect(new Set(slots).size).toBe(collection.length);
    expect(fs.existsSync(path.join(publicDir, "collection"))).toBe(true);
  });

  it("places every artwork inside the gallery with a valid approach point", () => {
    for (const artwork of collection) {
      const placement = getArtworkPlacement(artwork);
      expect(getZoneAt(placement.approach.x, placement.approach.z), artwork.id).toBe("gallery");
      expect(getZoneAt(placement.hotspot.x, placement.hotspot.z), artwork.id).toBe("gallery");
      expect(getZoneAt(placement.x, placement.z), artwork.id).toBe("gallery");
      expect(placement.approach.x).toBeGreaterThan(-12.6);
      expect(placement.approach.x).toBeLessThan(12.6);
      expect(placement.approach.z).toBeGreaterThan(-11.5);
      expect(placement.approach.z).toBeLessThan(-0.5);
      const hotspot = getHotspot(artworkHotspotId(artwork.id));
      expect(hotspot, artwork.id).toBeDefined();
      const distance = Math.hypot(
        hotspot!.approach.x - hotspot!.x,
        hotspot!.approach.z - hotspot!.z,
      );
      expect(distance, artwork.id).toBeLessThanOrEqual(hotspot!.radius);
      expect(hotspot!.kind).toBe("artwork");
      expect(hotspot!.evidence.artworkId).toBe(artwork.id);
      expect(hotspot!.evidence.infoEvidenceIds).toEqual([artwork.evidenceId]);
    }
  });
});

describe("hotspots and world", () => {
  it("has four stop stations plus twenty artwork hotspots with unique ids", () => {
    expect(staticHotspots).toHaveLength(4);
    expect(allHotspots).toHaveLength(24);
    const ids = new Set(allHotspots.map((hotspot) => hotspot.id));
    expect(ids.size).toBe(allHotspots.length);
    expect(staticHotspots.map((hotspot) => hotspot.id)).toEqual([
      "hs-stop-1926",
      "hs-stop-1927-ankara",
      "hs-stop-1927-foundation",
      "hs-stop-1930-1932",
    ]);
    for (const hotspot of staticHotspots) {
      expect(hotspot.kind).toBe("stop");
      expect(hotspot.evidence.infoEvidenceIds).toHaveLength(1);
      expect(STOP_EVIDENCE_IDS).toContain(hotspot.evidence.infoEvidenceIds![0]);
      expect(hotspot.actionLabel).toBe("Belgeyi İncele");
    }
  });

  it("places every hotspot in its declared zone with a reachable approach point", () => {
    for (const hotspot of allHotspots) {
      expect(getZoneAt(hotspot.x, hotspot.z), hotspot.id).toBe(hotspot.zone);
      expect(getZoneAt(hotspot.approach.x, hotspot.approach.z), hotspot.id).toBe(hotspot.zone);
      const distance = Math.hypot(
        hotspot.approach.x - hotspot.x,
        hotspot.approach.z - hotspot.z,
      );
      expect(distance, hotspot.id).toBeGreaterThan(0.5);
      expect(distance, hotspot.id).toBeLessThan(hotspot.radius);
      expect(hotspot.approach.x).toBeGreaterThan(WORLD.bounds.minX + WORLD.playerRadius);
      expect(hotspot.approach.x).toBeLessThan(WORLD.bounds.maxX - WORLD.playerRadius);
      expect(hotspot.approach.z).toBeGreaterThan(WORLD.bounds.minZ + WORLD.playerRadius);
      expect(hotspot.approach.z).toBeLessThan(WORLD.bounds.maxZ - WORLD.playerRadius);
    }
  });

  it("approach points are not blocked by collision colliders", () => {
    const radius = 0.3;
    for (const hotspot of allHotspots) {
      const { x, z } = hotspot.approach;
      for (const rect of WORLD.colliders) {
        const inside =
          x > rect.minX - radius &&
          x < rect.maxX + radius &&
          z > rect.minZ - radius &&
          z < rect.maxZ + radius;
        expect(inside, `${hotspot.id} blocked by ${JSON.stringify(rect)}`).toBe(false);
      }
      for (const circle of WORLD.circleColliders) {
        const distance = Math.hypot(x - circle.x, z - circle.z);
        expect(distance, `${hotspot.id} blocked by circle ${JSON.stringify(circle)}`).toBeGreaterThan(
          circle.r + radius,
        );
      }
    }
  });

  it("the player starts in the exterior courtyard facing the building", () => {
    expect(getZoneAt(WORLD.start.x, WORLD.start.z)).toBe("exterior");
    expect(WORLD.start.yaw).toBe(0);
  });
});
