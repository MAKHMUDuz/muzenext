import type { EngineHotspotDef, ZoneId } from "../types";
import { EPISODE_STOPS } from "./episode";
import { artworkHotspotId, collection, getArtworkPlacement } from "./collection";

/**
 * Episode 1 interaction points. Four guided evidence stops: three in the
 * courtyard / in front of the historic façade and one inside the
 * representative exhibition interior. Positions are metres on the same XZ
 * plane as the collision colliders in world.ts.
 */
const STOP_HINTS: Record<string, string> = {
  "hs-stop-1926": "Konya · Orta Muallim Mektebi'nin açılışı",
  "hs-stop-1927-ankara": "8 Ağustos 1927 · Tarihî binanın temeli",
  "hs-stop-1927-foundation": "1930 · Yeni hizmet binasında eğitim",
  "hs-stop-1930-1932": "1932 · Resim-İş eğitiminin başlangıcı",
};

const STOP_COORDS: Record<
  string,
  { x: number; z: number; radius: number; approach: { x: number; z: number }; zone: ZoneId }
> = {
  "hs-stop-1926": { x: 0, z: 24.6, radius: 3.4, approach: { x: 0, z: 26.6 }, zone: "exterior" },
  "hs-stop-1927-ankara": {
    x: -9.0,
    z: 23.0,
    radius: 3.3,
    approach: { x: -9.0, z: 25.0 },
    zone: "exterior",
  },
  "hs-stop-1927-foundation": {
    x: 9.0,
    z: 17.0,
    radius: 3.4,
    approach: { x: 9.0, z: 19.0 },
    zone: "exterior",
  },
  "hs-stop-1930-1932": {
    x: 0,
    z: 4.35,
    radius: 3.2,
    approach: { x: 0, z: 6.2 },
    zone: "lobby",
  },
};

export const staticHotspots: EngineHotspotDef[] = EPISODE_STOPS.map((stop) => {
  const coords = STOP_COORDS[stop.hotspotId];
  if (!coords) {
    throw new Error(`Missing coordinates for stop hotspot: ${stop.hotspotId}`);
  }
  return {
    id: stop.hotspotId,
    label: stop.title,
    hint: STOP_HINTS[stop.hotspotId],
    kind: "stop" as const,
    x: coords.x,
    z: coords.z,
    radius: coords.radius,
    approach: coords.approach,
    evidence: { infoEvidenceIds: [stop.evidenceId] },
    actionLabel: "Belgeyi İncele",
    zone: coords.zone,
  };
});

const artworkHotspots: EngineHotspotDef[] = collection.map((artwork) => {
  const placement = getArtworkPlacement(artwork);
  return {
    id: artworkHotspotId(artwork.id),
    label: `${artwork.artist} — ${artwork.title}`,
    hint: artwork.year ? `${artwork.year} · ${artwork.technique}` : artwork.technique,
    kind: "artwork" as const,
    x: placement.hotspot.x,
    z: placement.hotspot.z,
    radius: artwork.slot.wall === "back" ? 3.4 : 3.2,
    approach: placement.approach,
    evidence: {
      artworkId: artwork.id,
      infoEvidenceIds: [artwork.evidenceId],
    },
    actionLabel: "Eseri İncele",
    zone: "gallery" as ZoneId,
  };
});

export const allHotspots: EngineHotspotDef[] = [...staticHotspots, ...artworkHotspots];

const hotspotMap = new Map(allHotspots.map((hotspot) => [hotspot.id, hotspot]));

export function getHotspot(id: string): EngineHotspotDef | undefined {
  return hotspotMap.get(id);
}

export function requireHotspot(id: string): EngineHotspotDef {
  const hotspot = hotspotMap.get(id);
  if (!hotspot) {
    throw new Error(`Unknown hotspot: ${id}`);
  }
  return hotspot;
}

export function getHotspotsByKind(kind: EngineHotspotDef["kind"]): EngineHotspotDef[] {
  return allHotspots.filter((hotspot) => hotspot.kind === kind);
}
