export type ExhibitId = "nefertiti" | "mona-lisa" | "impression-sunrise";

export type QualityLevel = "low" | "balanced" | "high";

export type StationStatus = "locked" | "investigated" | "solved";

export interface Observation {
  id: string;
  text: string;
}

export interface Clue {
  id: string;
  title: string;
  summary: string;
  notebookNote: string;
}

export interface DeductionOption {
  id: string;
  label: string;
}

export interface DeductionQuestion {
  id: string;
  prompt: string;
  options: DeductionOption[];
  correctOptionId: string;
  explanation: string;
  wrongHint: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
}

export interface StationPlacement {
  x: number;
  interactZ: number;
}

export interface ExhibitDefinition {
  id: ExhibitId;
  order: number;
  caseNumber: string;
  title: string;
  artist: string;
  year: string;
  technique: string;
  location: string;
  eraLabel: string;
  eraYears: string;
  image: string;
  imageAlt: string;
  aspect: number;
  frameHeight: number;
  station: StationPlacement;
  caseSummary: string;
  observations: Observation[];
  clue: Clue;
  question: DeductionQuestion;
  badge: Badge;
  accent: string;
}

export interface ExhibitAttempt {
  attempts: number;
  solved: boolean;
  solvedAt?: number;
}

export interface ProgressState {
  version: 1;
  startedAt: number;
  completedAt?: number;
  collectedClueIds: string[];
  solvedExhibitIds: ExhibitId[];
  attempts: Partial<Record<ExhibitId, ExhibitAttempt>>;
  quality: QualityLevel;
}

export interface ProgressStats {
  solvedCount: number;
  clueCount: number;
  totalExhibits: number;
  totalAttempts: number;
  accuracy: number;
  allSolved: boolean;
  completionPercent: number;
}

export interface RankInfo {
  title: string;
  description: string;
  level: 1 | 2 | 3;
}
