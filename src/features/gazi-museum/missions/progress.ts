import type {
  EpisodeStop,
  ProgressState,
  ProgressStats,
  QualityLevel,
  RankInfo,
  ReducedMotionPreference,
  TimeOfDay,
} from "../types";
import { collection } from "../data/collection";
import {
  EPISODE_STOPS,
  STOP_EVIDENCE_IDS,
  getStopByEvidence,
} from "../data/episode";
import { allHotspots } from "../data/hotspots";

export const STORAGE_KEY = "gazi-taslarin-hafizasi:v2";
export const PROGRESS_VERSION = 1 as const;

export const QUALITY_LEVELS: QualityLevel[] = ["low", "balanced", "high", "ultra", "cinematic"];
export const TIME_OF_DAY_OPTIONS: TimeOfDay[] = ["day", "dusk", "night"];
export const REDUCED_MOTION_OPTIONS: ReducedMotionPreference[] = [
  "system",
  "reduce",
  "no-preference",
];

export const DEFAULT_VOLUME = 0.65;
export const DEFAULT_SENSITIVITY = 1;
export const MIN_SENSITIVITY = 0.3;
export const MAX_SENSITIVITY = 2;
const MAX_COUNTER = 9999;

const artworkEvidenceIds = new Set(collection.map((artwork) => artwork.evidenceId));
const stopEvidenceSet = new Set(STOP_EVIDENCE_IDS);

/** Known evidence = the four episode stops + the 20 artwork archive records. */
export function isKnownEvidenceId(id: string): boolean {
  return stopEvidenceSet.has(id) || artworkEvidenceIds.has(id);
}

export function isEpisodeEvidenceId(id: string): boolean {
  return stopEvidenceSet.has(id);
}

const artworkIdByEvidenceId = new Map(collection.map((artwork) => [artwork.evidenceId, artwork.id]));
const knownArtworkIds = new Set(collection.map((artwork) => artwork.id));

export function createInitialProgress(now: number = Date.now()): ProgressState {
  return {
    version: PROGRESS_VERSION,
    startedAt: now,
    evidenceIds: [],
    inspectedArtworkIds: [],
    quality: "balanced",
    timeOfDay: "day",
    audioEnabled: true,
    volume: DEFAULT_VOLUME,
    showFps: false,
    reducedMotion: "system",
    sensitivity: DEFAULT_SENSITIVITY,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeStringIds(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (trimmed.length === 0 || trimmed.length > 100) continue;
    if (seen.has(trimmed)) continue;
    seen.add(trimmed);
    if (result.length >= 500) break;
    result.push(trimmed);
  }
  return result;
}

function sanitizeTimestamp(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return fallback;
  return Math.floor(value);
}

function sanitizeVolume(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(1, Math.max(0, Math.round(value * 100) / 100));
}

export function sanitizeSensitivity(value: unknown, fallback: number = DEFAULT_SENSITIVITY): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  const clamped = Math.min(MAX_SENSITIVITY, Math.max(MIN_SENSITIVITY, value));
  return Math.round(clamped * 100) / 100;
}

function sanitizeBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function sanitizeQuality(value: unknown, fallback: QualityLevel): QualityLevel {
  return QUALITY_LEVELS.includes(value as QualityLevel) ? (value as QualityLevel) : fallback;
}

function sanitizeTimeOfDay(value: unknown, fallback: TimeOfDay): TimeOfDay {
  return TIME_OF_DAY_OPTIONS.includes(value as TimeOfDay) ? (value as TimeOfDay) : fallback;
}

function sanitizeReducedMotion(
  value: unknown,
  fallback: ReducedMotionPreference,
): ReducedMotionPreference {
  return REDUCED_MOTION_OPTIONS.includes(value as ReducedMotionPreference)
    ? (value as ReducedMotionPreference)
    : fallback;
}

function allStopsCollected(evidenceIds: Iterable<string>): boolean {
  const set = new Set(evidenceIds);
  return STOP_EVIDENCE_IDS.every((id) => set.has(id));
}

/**
 * Turn arbitrary parsed JSON into a valid ProgressState. Unknown evidence ids
 * are dropped, artwork evidence is kept in sync with inspectedArtworkIds, and
 * every preference falls back to a safe default.
 */
export function sanitizeProgress(input: unknown, now: number = Date.now()): ProgressState {
  const base = createInitialProgress(now);
  if (!isRecord(input)) {
    return base;
  }

  const evidence = new Set<string>();
  for (const id of sanitizeStringIds(input.evidenceIds)) {
    if (isKnownEvidenceId(id)) {
      evidence.add(id);
    }
  }
  const inspected = new Set<string>();
  for (const id of sanitizeStringIds(input.inspectedArtworkIds)) {
    if (knownArtworkIds.has(id)) {
      inspected.add(id);
    }
  }
  for (const evidenceId of [...evidence]) {
    const artworkId = artworkIdByEvidenceId.get(evidenceId);
    if (artworkId) {
      inspected.add(artworkId);
    }
  }
  for (const artwork of collection) {
    if (inspected.has(artwork.id)) {
      evidence.add(artwork.evidenceId);
    }
  }

  const complete = allStopsCollected(evidence);
  const completedAt =
    complete &&
    typeof input.completedAt === "number" &&
    Number.isFinite(input.completedAt) &&
    input.completedAt > 0
      ? Math.floor(input.completedAt)
      : complete
        ? now
        : undefined;

  return {
    version: PROGRESS_VERSION,
    startedAt: sanitizeTimestamp(input.startedAt, base.startedAt),
    ...(completedAt !== undefined ? { completedAt } : {}),
    evidenceIds: Array.from(evidence),
    inspectedArtworkIds: Array.from(inspected),
    quality: sanitizeQuality(input.quality, base.quality),
    timeOfDay: sanitizeTimeOfDay(input.timeOfDay, base.timeOfDay),
    audioEnabled: sanitizeBoolean(input.audioEnabled, base.audioEnabled),
    volume: sanitizeVolume(input.volume, base.volume),
    showFps: sanitizeBoolean(input.showFps, base.showFps),
    reducedMotion: sanitizeReducedMotion(input.reducedMotion, base.reducedMotion),
    sensitivity: sanitizeSensitivity(input.sensitivity, base.sensitivity),
  };
}

export function parseProgress(raw: string | null, now: number = Date.now()): ProgressState {
  if (!raw) {
    return createInitialProgress(now);
  }
  try {
    return sanitizeProgress(JSON.parse(raw), now);
  } catch {
    return createInitialProgress(now);
  }
}

export function serializeProgress(state: ProgressState): string {
  return JSON.stringify(state);
}

export interface AwardResult {
  state: ProgressState;
  newlyAwarded: string[];
}

/** Immutable evidence award. Unknown ids are ignored, duplicates are no-ops. */
export function awardEvidence(
  state: ProgressState,
  evidenceIds: string[],
  now: number = Date.now(),
): AwardResult {
  const existing = new Set(state.evidenceIds);
  const newlyAwarded: string[] = [];
  for (const id of evidenceIds) {
    if (!isKnownEvidenceId(id)) continue;
    if (existing.has(id)) continue;
    existing.add(id);
    newlyAwarded.push(id);
  }
  if (newlyAwarded.length === 0) {
    return { state, newlyAwarded };
  }

  const nextInspected = new Set(state.inspectedArtworkIds);
  let inspectedChanged = false;
  for (const evidenceId of newlyAwarded) {
    const artworkId = artworkIdByEvidenceId.get(evidenceId);
    if (artworkId && !nextInspected.has(artworkId)) {
      nextInspected.add(artworkId);
      inspectedChanged = true;
    }
  }

  const evidenceIdsNext = [...state.evidenceIds, ...newlyAwarded];
  const completedNow = allStopsCollected(evidenceIdsNext);
  const completedAt =
    completedNow && state.completedAt === undefined ? now : state.completedAt;

  const next: ProgressState = {
    ...state,
    evidenceIds: evidenceIdsNext,
    inspectedArtworkIds: inspectedChanged ? Array.from(nextInspected) : state.inspectedArtworkIds,
    ...(completedAt !== undefined ? { completedAt } : {}),
  };
  return { state: next, newlyAwarded };
}

/** Record that the visitor inspected a gallery artwork. */
export function recordArtworkInspection(
  state: ProgressState,
  artworkId: string,
  now: number = Date.now(),
): AwardResult {
  const artwork = collection.find((item) => item.id === artworkId);
  if (!artwork) {
    return { state, newlyAwarded: [] };
  }
  const withEvidence = awardEvidence(state, [artwork.evidenceId], now);
  if (withEvidence.state.inspectedArtworkIds.includes(artworkId)) {
    return withEvidence;
  }
  return {
    state: {
      ...withEvidence.state,
      inspectedArtworkIds: [...withEvidence.state.inspectedArtworkIds, artworkId],
    },
    newlyAwarded: withEvidence.newlyAwarded,
  };
}

// --- Derived views --------------------------------------------------------

export interface EpisodeProgressInfo {
  total: number;
  collected: number;
  percent: number;
  complete: boolean;
  completedStops: EpisodeStop[];
  currentStop: EpisodeStop | null;
}

export function isStopComplete(state: ProgressState, stop: EpisodeStop): boolean {
  return state.evidenceIds.includes(stop.evidenceId);
}

export function computeEpisodeProgress(state: ProgressState): EpisodeProgressInfo {
  const completedStops = EPISODE_STOPS.filter((stop) => isStopComplete(state, stop));
  const currentStop = EPISODE_STOPS.find((stop) => !isStopComplete(state, stop)) ?? null;
  const total = EPISODE_STOPS.length;
  const collected = completedStops.length;
  return {
    total,
    collected,
    percent: total > 0 ? Math.round((collected / total) * 100) : 0,
    complete: collected === total,
    completedStops,
    // Keep the current target strictly ordered: the first missing stop in
    // route order. Once all four are collected there is no target.
    currentStop,
  };
}

export function getCurrentStop(state: ProgressState): EpisodeStop | null {
  return computeEpisodeProgress(state).currentStop;
}

/** Hotspots already completed (stops with their evidence, artworks inspected). */
export function getCompletedHotspotIds(state: ProgressState): string[] {
  const completed: string[] = [];
  for (const hotspot of allHotspots) {
    if (hotspot.kind === "stop") {
      const ids = hotspot.evidence.infoEvidenceIds ?? [];
      if (ids.length > 0 && ids.every((id) => state.evidenceIds.includes(id))) {
        completed.push(hotspot.id);
      }
      continue;
    }
    if (hotspot.kind === "artwork" && hotspot.evidence.artworkId) {
      if (state.inspectedArtworkIds.includes(hotspot.evidence.artworkId)) {
        completed.push(hotspot.id);
      }
    }
  }
  return completed;
}

export function getProgressStats(state: ProgressState): ProgressStats {
  const episode = computeEpisodeProgress(state);
  const inspectedArtworks = collection.filter((artwork) =>
    state.inspectedArtworkIds.includes(artwork.id),
  ).length;
  const artworkEvidenceCount = collection.filter((artwork) =>
    state.evidenceIds.includes(artwork.evidenceId),
  ).length;

  return {
    completedMissions: episode.collected,
    totalMissions: episode.total,
    evidenceCount: episode.collected,
    totalEvidence: episode.total,
    requiredEvidenceCount: episode.collected,
    totalRequiredEvidence: episode.total,
    bonusEvidenceCount: artworkEvidenceCount,
    totalBonusEvidence: collection.length,
    inspectedArtworks,
    totalArtworks: collection.length,
    wrongAttempts: 0,
    percent: episode.percent,
    allMissionsComplete: episode.complete,
    completed: episode.complete,
  };
}

export function getRank(state: ProgressState): RankInfo {
  const episode = computeEpisodeProgress(state);
  if (episode.complete) {
    return {
      level: 3,
      title: "Gazi'nin Kökleri",
      description:
        "Bir Kurumun Doğuşu bölümünü tamamladın: 1926'dan 1932'ye uzanan kuruluş yıllarının dört kanıtını arşiv defterinde birleştirdin.",
    };
  }
  if (episode.collected >= 2) {
    return {
      level: 2,
      title: "Miras Araştırmacısı",
      description:
        "Kanıtların bir kısmını topladın. Yön oklarını izleyerek sıradaki tarihî durağı incele.",
    };
  }
  return {
    level: 1,
    title: "Misafir Araştırmacı",
    description:
      "Keşif yeni başladı. Konya'daki kuruluş yıllarından başlayarak dört tarihî kanıtı topla.",
  };
}

export function getEvidenceLabelForId(evidenceId: string): string | null {
  return getStopByEvidence(evidenceId)?.evidenceLabel ?? null;
}

/** Kept for the legacy quiz components that still type-check against these result shapes. */
export interface QuizSubmitResult {
  outcome: "correct" | "wrong" | "invalid";
  alreadySolved?: boolean;
  state: ProgressState;
  newlyAwarded: string[];
}

export interface TimelineCheckResult {
  correct: boolean;
  invalid?: boolean;
  alreadySolved?: boolean;
  mistakeCount: number;
  state: ProgressState;
  newlyAwarded: string[];
}

export type PreferencePatch = Partial<
  Pick<
    ProgressState,
    | "quality"
    | "timeOfDay"
    | "audioEnabled"
    | "volume"
    | "showFps"
    | "reducedMotion"
    | "sensitivity"
  >
>;

export function updatePreferences(state: ProgressState, patch: PreferencePatch): ProgressState {
  return {
    ...state,
    quality:
      patch.quality !== undefined ? sanitizeQuality(patch.quality, state.quality) : state.quality,
    timeOfDay:
      patch.timeOfDay !== undefined
        ? sanitizeTimeOfDay(patch.timeOfDay, state.timeOfDay)
        : state.timeOfDay,
    audioEnabled:
      patch.audioEnabled !== undefined
        ? sanitizeBoolean(patch.audioEnabled, state.audioEnabled)
        : state.audioEnabled,
    volume: patch.volume !== undefined ? sanitizeVolume(patch.volume, state.volume) : state.volume,
    showFps:
      patch.showFps !== undefined ? sanitizeBoolean(patch.showFps, state.showFps) : state.showFps,
    reducedMotion:
      patch.reducedMotion !== undefined
        ? sanitizeReducedMotion(patch.reducedMotion, state.reducedMotion)
        : state.reducedMotion,
    sensitivity:
      patch.sensitivity !== undefined
        ? sanitizeSensitivity(patch.sensitivity, state.sensitivity)
        : state.sensitivity,
  };
}

/** Wipe episode progress but keep the visitor's preferences. */
export function resetProgress(state: ProgressState, now: number = Date.now()): ProgressState {
  return {
    ...createInitialProgress(now),
    quality: state.quality,
    timeOfDay: state.timeOfDay,
    audioEnabled: state.audioEnabled,
    volume: state.volume,
    showFps: state.showFps,
    reducedMotion: state.reducedMotion,
    sensitivity: state.sensitivity,
  };
}

void MAX_COUNTER;
