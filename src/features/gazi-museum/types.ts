export type QualityLevel = "low" | "balanced" | "high" | "ultra" | "cinematic";

export type TimeOfDay = "day" | "dusk" | "night";

export type ReducedMotionPreference = "system" | "reduce" | "no-preference";

export type HotspotKind =
  | "stop"
  | "info"
  | "timeline"
  | "observatory"
  | "route"
  | "artwork"
  | "final";

export type ZoneId = "exterior" | "lobby" | "gallery";

export type VerificationStatus = "verified" | "needs-review";

export type FactCategory =
  | "institution"
  | "architecture"
  | "ataturk"
  | "art-education"
  | "museum"
  | "collection";

export interface HistoricalSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  accessedAt: string;
  note?: string;
}

/**
 * Every historical statement shown in the episode uses this contract. Only
 * official gazi.edu.tr pages are allowed as sources.
 */
export interface HistoricalFact {
  id: string;
  year: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  sourceTitle: string;
  sourceUrl: string;
  confidence: "verified" | "needs-review";
}

/** One guided evidence stop of Episode 1. */
export type EpisodeStopId =
  | "stop-1926-founding"
  | "stop-1927-ankara"
  | "stop-1927-foundation"
  | "stop-1930-1932";

export interface EpisodeStopBodyBlock {
  heading?: string;
  text: string;
}

export interface EpisodeStop {
  id: EpisodeStopId;
  order: 1 | 2 | 3 | 4;
  /** Hotspot id in data/hotspots.ts. */
  hotspotId: string;
  evidenceId: string;
  evidenceLabel: string;
  /** Large year / date shown in the HUD and archive cards. */
  year: string;
  /** Panel title, e.g. "1926 — Orta Muallim Mektebi". */
  title: string;
  /** Short guidance heading in the HUD mission card. */
  hudTitle: string;
  hudDescription: string;
  /** Body blocks shown in the stop panel. */
  blocks: EpisodeStopBodyBlock[];
  /** Optional emphasised note below the body. */
  extraNote?: string;
  /** Source and reconstruction notes shown in the panel footer. */
  notes: string[];
  factIds: string[];
  sourceIds: string[];
  zone: ZoneId;
  /** Discriminant for the panel's illustrative diagram. */
  visual: "archive-table" | "journey-map" | "foundation-plan" | "service-building" | "interior-exhibits";
  /** Waypoints the guidance arrow follows before pointing at the stop itself. */
  guidanceWaypoints: { x: number; z: number }[];
}

/** Single discriminated union for every modal panel in the game. */
export type ActivePanel =
  | { type: "stop"; stopId: EpisodeStopId }
  | { type: "artwork"; artworkId: string }
  | { type: "archive" }
  | { type: "settings" }
  | { type: "controls" }
  | { type: "menu" }
  | { type: "chapter" };

export type ArtworkLoadStatus = "pending" | "loaded" | "failed";

export interface ArtworkDiagnostic {
  id: string;
  path: string;
  status: ArtworkLoadStatus;
  error: string | null;
  materialName: string;
  meshVisible: boolean;
  aspectOk: boolean;
  actualAspect: number | null;
  expectedAspect: number;
}

export interface DebugSnapshot {
  rendererName: string;
  fps: number;
  activeMission: string | null;
  pointerLocked: boolean;
  artworks: ArtworkDiagnostic[];
  summary: {
    total: number;
    loaded: number;
    failed: number;
    pending: number;
  };
}

export interface Evidence {
  id: string;
  title: string;
  description: string;
  historicalDate?: string;
  sourceUrl: string;
  sourceTitle: string;
  sourceId: string;
  image?: string;
  imageAlt?: string;
  missionId: string;
  factIds: string[];
  category: FactCategory;
  /** Bonus evidence is optional for mission completion. */
  bonus?: boolean;
}

export interface MissionObjective {
  id: string;
  label: string;
  evidenceId?: string;
  hotspotId?: string;
}

export interface MissionReward {
  id: string;
  name: string;
  description: string;
}

export interface MissionDefinition {
  id: string;
  order: number;
  chapter: string;
  title: string;
  subtitle: string;
  description: string;
  historicDates: string;
  objectives: MissionObjective[];
  requiredEvidence: string[];
  reward: MissionReward;
  /** True only for the closing mission, which requires every previous mission. */
  final?: boolean;
}

export interface ArtworkRecord {
  id: string;
  title: string;
  artist: string;
  /** Null when the official record does not state a production year. */
  year: string | null;
  technique: string;
  dimensions: string;
  image: string;
  imageAlt: string;
  aspect: number;
  artistPageUrl: string;
  artistPageTitle: string;
  catalogueNote: string;
  observationPrompt: string;
  /** Evidence id awarded when the artwork is inspected. */
  evidenceId: string;
  /** Mission that owns this artwork's evidence (defaults to the gallery mission). */
  missionId?: string;
  /** True only for optional archive items; defaults to !core. */
  bonus?: boolean;
  /** Required for the "Gazi'nin Sanatçıları" mission. */
  core: boolean;
  /** Wall slot: side/back of the gallery or the entrance wall. */
  slot: { wall: "left" | "right" | "back" | "front-left" | "front-right"; index: number };
}

export interface HotspotEvidence {
  /** Evidence id awarded as soon as an info panel is opened. */
  infoEvidenceIds?: string[];
  timeline?: boolean;
  observatory?: boolean;
  route?: boolean;
  artworkId?: string;
}

export interface EngineHotspotDef {
  id: string;
  label: string;
  /** Secondary HUD line shown next to the action label. */
  hint?: string;
  kind: HotspotKind;
  /** World coordinates of the interaction object. */
  x: number;
  z: number;
  radius: number;
  /** Clear standing position used by click-to-walk. */
  approach: { x: number; z: number };
  evidence: HotspotEvidence;
  /** Shown in the HUD prompt while the hotspot has not been completed. */
  actionLabel: string;
  zone: ZoneId;
}

export interface TimelineEvent {
  id: string;
  year: string;
  sortYear: number;
  title: string;
  description: string;
  detail?: string;
  sourceId: string;
  sourceUrl: string;
  sourceTitle: string;
  category: FactCategory;
  verificationStatus: VerificationStatus;
  /** Used in the ordering mini-game. */
  orderingPrompt?: string;
}

export interface HistoricalFigure {
  id: string;
  name: string;
  role: string;
  description: string;
  sourceId: string;
  sourceUrl: string;
  sourceTitle: string;
  verificationStatus: VerificationStatus;
  relatedEvidenceIds: string[];
}

export interface ArchitectureFeature {
  id: string;
  title: string;
  description: string;
  sourceId: string;
  sourceUrl: string;
  sourceTitle: string;
  verificationStatus: VerificationStatus;
  reconstructed: boolean;
  reconstructionNote?: string;
}

export interface ProgressState {
  version: 1;
  startedAt: number;
  completedAt?: number;
  /** Collected evidence ids: the four episode stops plus artwork archive evidence. */
  evidenceIds: string[];
  inspectedArtworkIds: string[];
  quality: QualityLevel;
  timeOfDay: TimeOfDay;
  audioEnabled: boolean;
  volume: number;
  showFps: boolean;
  reducedMotion: ReducedMotionPreference;
  /** Mouse / touch look sensitivity multiplier (0.3 – 2.0, default 1). */
  sensitivity: number;
}

export interface MissionProgressInfo {
  mission: MissionDefinition;
  completed: boolean;
  collected: number;
  total: number;
  percent: number;
  missingEvidenceIds: string[];
}

export interface ProgressStats {
  completedMissions: number;
  totalMissions: number;
  evidenceCount: number;
  totalEvidence: number;
  requiredEvidenceCount: number;
  totalRequiredEvidence: number;
  bonusEvidenceCount: number;
  totalBonusEvidence: number;
  inspectedArtworks: number;
  totalArtworks: number;
  wrongAttempts: number;
  percent: number;
  allMissionsComplete: boolean;
  completed: boolean;
}

export interface RankInfo {
  level: 1 | 2 | 3;
  title: string;
  description: string;
}

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
  wrongHint: string;
}

export interface RouteStop {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
}

export type InfoPanelVisual = "none" | "photo-compare" | "quote" | "atelier" | "case";

export interface InfoPanelDef {
  hotspotId: string;
  eyebrow: string;
  title: string;
  dateLabel?: string;
  lead: string;
  /** Body paragraphs. Every statement must be backed by factIds. */
  paragraphs: string[];
  factIds: string[];
  figureIds?: string[];
  architectureIds?: string[];
  sourceIds: string[];
  /** Evidence awarded as soon as the panel is opened. */
  awardEvidenceIds: string[];
  visual: InfoPanelVisual;
  reconstructionNotice?: string;
  comparisonImage?: {
    src: string;
    alt: string;
    caption: string;
    sourceId: string;
    note: string;
  };
}

export type PanelId =
  | "missions"
  | "timeline"
  | "archive"
  | "evidence"
  | "controls"
  | "settings"
  | "menu"
  | "info"
  | "artwork"
  | "timeline-game"
  | "observatory"
  | "route-game"
  | "finale";

export type SoundName =
  | "menu"
  | "open"
  | "close"
  | "evidence"
  | "mission"
  | "document"
  | "wrong"
  | "success"
  | "chapter"
  | "door";

export interface PathTraceStatus {
  state: "idle" | "preparing" | "rendering" | "done" | "unavailable" | "cancelled";
  message: string;
  progress?: number;
  samples?: number;
}
