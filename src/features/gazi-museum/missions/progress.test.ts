import { describe, expect, it } from "vitest";

import { collection } from "../data/collection";
import { EPISODE_STOPS, STOP_EVIDENCE_IDS } from "../data/episode";
import { allHotspots } from "../data/hotspots";
import {
  DEFAULT_SENSITIVITY,
  DEFAULT_VOLUME,
  MAX_SENSITIVITY,
  MIN_SENSITIVITY,
  STORAGE_KEY,
  awardEvidence,
  computeEpisodeProgress,
  createInitialProgress,
  getCompletedHotspotIds,
  getCurrentStop,
  getEvidenceLabelForId,
  getProgressStats,
  getRank,
  isEpisodeEvidenceId,
  isKnownEvidenceId,
  parseProgress,
  recordArtworkInspection,
  resetProgress,
  sanitizeProgress,
  sanitizeSensitivity,
  serializeProgress,
  updatePreferences,
} from "./progress";

const STOP_IDS = [...STOP_EVIDENCE_IDS];

describe("progress state", () => {
  it("starts with safe defaults", () => {
    const state = createInitialProgress(1000);
    expect(state.version).toBe(1);
    expect(state.startedAt).toBe(1000);
    expect(state.completedAt).toBeUndefined();
    expect(state.evidenceIds).toEqual([]);
    expect(state.inspectedArtworkIds).toEqual([]);
    expect(state.quality).toBe("balanced");
    expect(state.timeOfDay).toBe("day");
    expect(state.audioEnabled).toBe(true);
    expect(state.volume).toBe(DEFAULT_VOLUME);
    expect(state.showFps).toBe(false);
    expect(state.reducedMotion).toBe("system");
    expect(state.sensitivity).toBe(DEFAULT_SENSITIVITY);
    expect(STORAGE_KEY).toBe("gazi-taslarin-hafizasi:v2");
  });

  it("parses null, garbage and wrong shapes without throwing", () => {
    expect(parseProgress(null, 5).startedAt).toBe(5);
    expect(parseProgress("{broken", 5).evidenceIds).toEqual([]);
    expect(parseProgress("[]", 5).evidenceIds).toEqual([]);
    expect(parseProgress('"text"', 5).evidenceIds).toEqual([]);
    expect(parseProgress("42", 5).quality).toBe("balanced");
  });

  it("sanitizes malformed fields, drops unknown evidence and clamps preferences", () => {
    const state = sanitizeProgress(
      {
        startedAt: -3,
        evidenceIds: ["ev-stop-1926", "ev-stop-1926", 7, "", "ev-legacy-unknown", collection[0].evidenceId],
        inspectedArtworkIds: "nope",
        quality: "potato",
        timeOfDay: "night",
        audioEnabled: false,
        volume: 9,
        showFps: 1,
        reducedMotion: "reduce",
        sensitivity: 99,
        completedAt: "soon",
      },
      123,
    );
    expect(state.startedAt).toBe(123);
    expect(state.evidenceIds).toEqual(["ev-stop-1926", collection[0].evidenceId]);
    expect(state.inspectedArtworkIds).toEqual([collection[0].id]);
    expect(state.quality).toBe("balanced");
    expect(state.timeOfDay).toBe("night");
    expect(state.audioEnabled).toBe(false);
    expect(state.volume).toBe(1);
    expect(state.showFps).toBe(false);
    expect(state.reducedMotion).toBe("reduce");
    expect(state.sensitivity).toBe(MAX_SENSITIVITY);
    expect(state.completedAt).toBeUndefined();
  });

  it("re-links artwork evidence and inspected artwork ids in both directions", () => {
    const fromOldSave = parseProgress(
      JSON.stringify({
        evidenceIds: [STOP_IDS[0], "ev-legacy-unknown", collection[0].evidenceId],
        inspectedArtworkIds: [collection[1].id],
      }),
      1,
    );
    expect(fromOldSave.evidenceIds).toContain(STOP_IDS[0]);
    expect(fromOldSave.evidenceIds).not.toContain("ev-legacy-unknown");
    expect(fromOldSave.evidenceIds).toContain(collection[0].evidenceId);
    expect(fromOldSave.evidenceIds).toContain(collection[1].evidenceId);
    expect(fromOldSave.inspectedArtworkIds).toEqual([collection[1].id, collection[0].id]);
  });

  it("marks completedAt when all four stops are already present in a saved state", () => {
    const restored = sanitizeProgress({ evidenceIds: STOP_IDS }, 77);
    expect(restored.completedAt).toBe(77);
    const preserved = sanitizeProgress({ evidenceIds: STOP_IDS, completedAt: 42 }, 77);
    expect(preserved.completedAt).toBe(42);
    const partial = sanitizeProgress({ evidenceIds: STOP_IDS.slice(0, 3), completedAt: 42 }, 77);
    expect(partial.completedAt).toBeUndefined();
  });

  it("round-trips through serialize/parse", () => {
    const state = updatePreferences(createInitialProgress(10), {
      quality: "high",
      timeOfDay: "dusk",
      volume: 0.3,
      showFps: true,
      sensitivity: 1.4,
    });
    const restored = parseProgress(serializeProgress(state), 999);
    expect(restored).toEqual(state);
  });

  it("resetProgress keeps preferences but clears evidence and completion", () => {
    let state = awardEvidence(createInitialProgress(1), STOP_IDS, 2).state;
    state = updatePreferences(state, {
      quality: "ultra",
      audioEnabled: false,
      volume: 0.2,
      sensitivity: 0.6,
    });
    expect(state.completedAt).toBe(2);
    const reset = resetProgress(state, 50);
    expect(reset.evidenceIds).toEqual([]);
    expect(reset.inspectedArtworkIds).toEqual([]);
    expect(reset.startedAt).toBe(50);
    expect(reset.completedAt).toBeUndefined();
    expect(reset.quality).toBe("ultra");
    expect(reset.audioEnabled).toBe(false);
    expect(reset.volume).toBe(0.2);
    expect(reset.sensitivity).toBe(0.6);
  });

  it("sanitizes sensitivity and preference updates", () => {
    expect(sanitizeSensitivity(0)).toBe(MIN_SENSITIVITY);
    expect(sanitizeSensitivity(5)).toBe(MAX_SENSITIVITY);
    expect(sanitizeSensitivity(Number.NaN, 1.2)).toBe(1.2);
    expect(sanitizeSensitivity("1.5")).toBe(1);
    expect(sanitizeSensitivity(1.234)).toBe(1.23);

    const state = createInitialProgress(1);
    const updated = updatePreferences(state, {
      quality: "potato" as never,
      volume: -5,
      timeOfDay: "night",
      sensitivity: 0.05,
    });
    expect(updated.quality).toBe("balanced");
    expect(updated.volume).toBe(0);
    expect(updated.timeOfDay).toBe("night");
    expect(updated.sensitivity).toBe(MIN_SENSITIVITY);
  });

  it("recognises the four stop evidence ids and all twenty artwork evidence ids", () => {
    for (const id of STOP_IDS) {
      expect(isKnownEvidenceId(id)).toBe(true);
      expect(isEpisodeEvidenceId(id)).toBe(true);
    }
    for (const artwork of collection) {
      expect(isKnownEvidenceId(artwork.evidenceId)).toBe(true);
      expect(isEpisodeEvidenceId(artwork.evidenceId)).toBe(false);
    }
    expect(isKnownEvidenceId("ev-legacy-unknown")).toBe(false);
  });
});

describe("evidence award", () => {
  it("is immutable, deduplicated and ignores unknown ids", () => {
    const initial = createInitialProgress(1);
    const first = awardEvidence(initial, [STOP_IDS[0], STOP_IDS[0], "nope"], 2);
    expect(first.newlyAwarded).toEqual([STOP_IDS[0]]);
    expect(first.state).not.toBe(initial);
    expect(initial.evidenceIds).toEqual([]);
    const second = awardEvidence(first.state, [STOP_IDS[0], STOP_IDS[1]], 3);
    expect(second.newlyAwarded).toEqual([STOP_IDS[1]]);
    expect(second.state.evidenceIds).toEqual([STOP_IDS[0], STOP_IDS[1]]);
    const third = awardEvidence(second.state, [STOP_IDS[1]], 4);
    expect(third.state).toBe(second.state);
    expect(third.newlyAwarded).toEqual([]);
  });

  it("sets completedAt exactly once when the fourth stop is awarded", () => {
    let state = createInitialProgress(1);
    for (const [index, id] of STOP_IDS.entries()) {
      const result = awardEvidence(state, [id], 10 + index);
      state = result.state;
      if (index < 3) {
        expect(state.completedAt).toBeUndefined();
      } else {
        expect(state.completedAt).toBe(13);
      }
    }
    const repeat = awardEvidence(state, [STOP_IDS[0]], 99);
    expect(repeat.state).toBe(state);
    expect(repeat.state.completedAt).toBe(13);
  });

  it("records artwork inspection and mirrors it into the evidence list", () => {
    const artwork = collection[0];
    const initial = createInitialProgress(1);
    const result = recordArtworkInspection(initial, artwork.id, 2);
    expect(result.newlyAwarded).toEqual([artwork.evidenceId]);
    expect(result.state.inspectedArtworkIds).toEqual([artwork.id]);
    expect(result.state.evidenceIds).toEqual([artwork.evidenceId]);
    expect(result.state.completedAt).toBeUndefined();
    const repeat = recordArtworkInspection(result.state, artwork.id, 3);
    expect(repeat.state).toBe(result.state);
    expect(repeat.newlyAwarded).toEqual([]);
    expect(recordArtworkInspection(result.state, "missing-artwork").state).toBe(result.state);
  });

  it("awards artwork evidence through awardEvidence and syncs inspectedArtworkIds", () => {
    const artwork = collection[2];
    const result = awardEvidence(createInitialProgress(1), [artwork.evidenceId], 5);
    expect(result.newlyAwarded).toEqual([artwork.evidenceId]);
    expect(result.state.inspectedArtworkIds).toEqual([artwork.id]);
  });
});

describe("episode progress, hotspots and rank", () => {
  it("follows the four-stop route in order and reports the first missing stop", () => {
    const initial = createInitialProgress(1);
    let episode = computeEpisodeProgress(initial);
    expect(episode).toMatchObject({ total: 4, collected: 0, percent: 0, complete: false });
    expect(episode.currentStop?.id).toBe(EPISODE_STOPS[0].id);
    expect(episode.completedStops).toEqual([]);

    let state = awardEvidence(initial, [STOP_IDS[0]], 2).state;
    episode = computeEpisodeProgress(state);
    expect(episode.collected).toBe(1);
    expect(episode.percent).toBe(25);
    expect(episode.completedStops.map((stop) => stop.id)).toEqual([EPISODE_STOPS[0].id]);
    expect(episode.currentStop?.id).toBe(EPISODE_STOPS[1].id);
    expect(getCurrentStop(state)?.id).toBe(EPISODE_STOPS[1].id);

    // Out-of-order completion still points at the first missing stop in route order.
    state = awardEvidence(state, [STOP_IDS[3]], 3).state;
    expect(getCurrentStop(state)?.id).toBe(EPISODE_STOPS[1].id);
    expect(computeEpisodeProgress(state).collected).toBe(2);
    expect(computeEpisodeProgress(state).percent).toBe(50);

    state = awardEvidence(state, [STOP_IDS[1], STOP_IDS[2]], 4).state;
    episode = computeEpisodeProgress(state);
    expect(episode.complete).toBe(true);
    expect(episode.currentStop).toBeNull();
    expect(episode.percent).toBe(100);
    expect(episode.completedStops.map((stop) => stop.order)).toEqual([1, 2, 3, 4]);
    expect(getCurrentStop(state)).toBeNull();
  });

  it("derives completed hotspot ids from stop and artwork evidence", () => {
    expect(getCompletedHotspotIds(createInitialProgress(1))).toEqual([]);
    const artwork = collection[0];
    const state = recordArtworkInspection(
      awardEvidence(createInitialProgress(1), [STOP_IDS[0]], 2).state,
      artwork.id,
      3,
    ).state;
    const completed = getCompletedHotspotIds(state);
    expect(completed).toEqual([
      "hs-stop-1926",
      `hs-art-${artwork.id}`,
    ]);
    // Every hotspot id produced is a real hotspot.
    const ids = new Set(allHotspots.map((hotspot) => hotspot.id));
    for (const id of completed) {
      expect(ids.has(id)).toBe(true);
    }
  });

  it("reports stats and rank for fresh, partial and complete states", () => {
    const fresh = createInitialProgress(1);
    expect(getProgressStats(fresh)).toMatchObject({
      completedMissions: 0,
      totalMissions: 4,
      evidenceCount: 0,
      totalEvidence: 4,
      inspectedArtworks: 0,
      totalArtworks: 20,
      percent: 0,
      completed: false,
      allMissionsComplete: false,
    });
    expect(getRank(fresh).level).toBe(1);

    const partial = awardEvidence(fresh, [STOP_IDS[0], STOP_IDS[1]], 2).state;
    expect(getProgressStats(partial).completedMissions).toBe(2);
    expect(getProgressStats(partial).percent).toBe(50);
    expect(getRank(partial)).toMatchObject({ level: 2, title: "Miras Araştırmacısı" });

    let complete = awardEvidence(partial, STOP_IDS.slice(2), 3).state;
    complete = recordArtworkInspection(complete, collection[0].id, 4).state;
    const stats = getProgressStats(complete);
    expect(stats.completedMissions).toBe(4);
    expect(stats.evidenceCount).toBe(4);
    expect(stats.bonusEvidenceCount).toBe(1);
    expect(stats.totalBonusEvidence).toBe(20);
    expect(stats.inspectedArtworks).toBe(1);
    expect(stats.percent).toBe(100);
    expect(stats.completed).toBe(true);
    expect(stats.allMissionsComplete).toBe(true);
    expect(getRank(complete)).toMatchObject({ level: 3, title: "Gazi'nin Kökleri" });
  });

  it("looks up evidence labels for the episode stops", () => {
    expect(getEvidenceLabelForId("ev-stop-1926")).toBe("KANIT 1/4 — 1926 Kuruluş");
    expect(getEvidenceLabelForId("ev-stop-1930-1932")).toBe("KANIT 4/4 — Sanat Eğitimi");
    expect(getEvidenceLabelForId("unknown")).toBeNull();
  });
});
