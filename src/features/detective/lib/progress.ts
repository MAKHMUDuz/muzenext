import {
  caseExhibits,
  exhibitIds,
  getExhibit,
  getExhibitByClueId,
  totalExhibits,
} from "../data/case";
import type {
  ExhibitAttempt,
  ExhibitId,
  ProgressState,
  ProgressStats,
  QualityLevel,
  RankInfo,
  StationStatus,
} from "../types";

export const PROGRESS_VERSION = 1 as const;
export const STORAGE_KEY = "gazi-sanat-dedektifleri:v1";

const QUALITY_LEVELS: QualityLevel[] = ["low", "balanced", "high"];

export function isExhibitId(value: unknown): value is ExhibitId {
  return typeof value === "string" && (exhibitIds as string[]).includes(value);
}

export function isQualityLevel(value: unknown): value is QualityLevel {
  return typeof value === "string" && (QUALITY_LEVELS as string[]).includes(value);
}

export function createInitialProgress(now = Date.now()): ProgressState {
  return {
    version: PROGRESS_VERSION,
    startedAt: now,
    collectedClueIds: [],
    solvedExhibitIds: [],
    attempts: {},
    quality: "balanced",
  };
}

function sanitizeAttempt(
  value: unknown,
  expectedSolved: boolean,
  now: number,
): ExhibitAttempt {
  if (typeof value !== "object" || value === null) {
    return { attempts: expectedSolved ? 1 : 0, solved: expectedSolved };
  }

  const record = value as Record<string, unknown>;
  const rawAttempts =
    typeof record.attempts === "number" && Number.isFinite(record.attempts)
      ? Math.floor(record.attempts)
      : 0;
  const attempts = Math.min(999, Math.max(expectedSolved ? 1 : 0, rawAttempts));
  const solved = expectedSolved || record.solved === true;
  const rawSolvedAt = record.solvedAt;
  const solvedAt =
    solved && typeof rawSolvedAt === "number" && Number.isFinite(rawSolvedAt) && rawSolvedAt > 0
      ? rawSolvedAt
      : solved
        ? now
        : undefined;

  return { attempts, solved, ...(solvedAt !== undefined ? { solvedAt } : {}) };
}

/**
 * Accepts arbitrary data (localStorage JSON, legacy shapes, corrupted values)
 * and returns a safe, internally consistent progress object.
 */
export function sanitizeProgress(value: unknown, now = Date.now()): ProgressState {
  if (typeof value !== "object" || value === null) {
    return createInitialProgress(now);
  }

  const record = value as Record<string, unknown>;
  const rawStartedAt = record.startedAt;
  const startedAt =
    typeof rawStartedAt === "number" && Number.isFinite(rawStartedAt) && rawStartedAt > 0
      ? rawStartedAt
      : now;

  const rawClues = Array.isArray(record.collectedClueIds)
    ? record.collectedClueIds
    : [];
  const collectedClueIds: string[] = [];
  for (const rawClue of rawClues) {
    if (typeof rawClue !== "string" || collectedClueIds.includes(rawClue)) {
      continue;
    }
    const exhibit = getExhibitByClueId(rawClue);
    if (exhibit) {
      collectedClueIds.push(rawClue);
    }
  }

  const rawSolved = Array.isArray(record.solvedExhibitIds)
    ? record.solvedExhibitIds
    : [];
  const solvedExhibitIds: ExhibitId[] = [];
  for (const rawId of rawSolved) {
    if (isExhibitId(rawId) && !solvedExhibitIds.includes(rawId)) {
      solvedExhibitIds.push(rawId);
    }
  }
  solvedExhibitIds.sort(
    (left, right) => getExhibit(left).order - getExhibit(right).order,
  );

  // A solved exhibit must always have its clue collected (self-healing data).
  for (const id of solvedExhibitIds) {
    const clueId = getExhibit(id).clue.id;
    if (!collectedClueIds.includes(clueId)) {
      collectedClueIds.push(clueId);
    }
  }

  const rawAttempts =
    typeof record.attempts === "object" && record.attempts !== null
      ? (record.attempts as Record<string, unknown>)
      : {};
  const attempts: Partial<Record<ExhibitId, ExhibitAttempt>> = {};
  for (const id of exhibitIds) {
    const solved = solvedExhibitIds.includes(id);
    const source = rawAttempts[id];
    if (source !== undefined || solved) {
      attempts[id] = sanitizeAttempt(source, solved, now);
    }
  }
  for (const id of solvedExhibitIds) {
    if (!attempts[id]) {
      attempts[id] = sanitizeAttempt(undefined, true, now);
    }
  }

  const quality = isQualityLevel(record.quality) ? record.quality : "balanced";

  const allSolved = solvedExhibitIds.length === totalExhibits;
  const rawCompletedAt = record.completedAt;
  const completedAt =
    allSolved && typeof rawCompletedAt === "number" && Number.isFinite(rawCompletedAt)
      ? rawCompletedAt
      : allSolved
        ? now
        : undefined;

  return {
    version: PROGRESS_VERSION,
    startedAt,
    ...(completedAt !== undefined ? { completedAt } : {}),
    collectedClueIds,
    solvedExhibitIds,
    attempts,
    quality,
  };
}

export function parseProgress(raw: string | null, now = Date.now()): ProgressState {
  if (!raw) {
    return createInitialProgress(now);
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    return sanitizeProgress(parsed, now);
  } catch {
    return createInitialProgress(now);
  }
}

export function serializeProgress(progress: ProgressState): string {
  return JSON.stringify(progress);
}

export function hasCollectedClue(progress: ProgressState, exhibitId: ExhibitId): boolean {
  const exhibit = getExhibit(exhibitId);
  return progress.collectedClueIds.includes(exhibit.clue.id);
}

export function isExhibitSolved(progress: ProgressState, exhibitId: ExhibitId): boolean {
  return progress.solvedExhibitIds.includes(exhibitId);
}

export function getExhibitStatus(
  progress: ProgressState,
  exhibitId: ExhibitId,
): StationStatus {
  if (isExhibitSolved(progress, exhibitId)) {
    return "solved";
  }
  return hasCollectedClue(progress, exhibitId) ? "investigated" : "locked";
}

export function getStationStatuses(
  progress: ProgressState,
): Record<ExhibitId, StationStatus> {
  const entries = exhibitIds.map((id) => [id, getExhibitStatus(progress, id)] as const);
  return Object.fromEntries(entries) as Record<ExhibitId, StationStatus>;
}

export function collectClue(
  progress: ProgressState,
  exhibitId: ExhibitId,
): ProgressState {
  if (!isExhibitId(exhibitId)) {
    return progress;
  }

  const exhibit = getExhibit(exhibitId);
  if (progress.collectedClueIds.includes(exhibit.clue.id)) {
    return progress;
  }

  return {
    ...progress,
    collectedClueIds: [...progress.collectedClueIds, exhibit.clue.id],
  };
}

export interface SubmitAnswerResult {
  progress: ProgressState;
  outcome: "correct" | "incorrect" | "already-solved" | "invalid";
}

export function submitAnswer(
  progress: ProgressState,
  exhibitId: ExhibitId,
  optionId: string,
  now = Date.now(),
): SubmitAnswerResult {
  if (!isExhibitId(exhibitId)) {
    return { progress, outcome: "invalid" };
  }

  const exhibit = getExhibit(exhibitId);
  const optionExists = exhibit.question.options.some((option) => option.id === optionId);
  if (!optionExists) {
    return { progress, outcome: "invalid" };
  }

  if (progress.solvedExhibitIds.includes(exhibitId)) {
    return { progress, outcome: "already-solved" };
  }

  const previous = progress.attempts[exhibitId] ?? { attempts: 0, solved: false };
  const attempts = previous.attempts + 1;
  const correct = optionId === exhibit.question.correctOptionId;

  if (!correct) {
    return {
      outcome: "incorrect",
      progress: {
        ...progress,
        attempts: {
          ...progress.attempts,
          [exhibitId]: { attempts, solved: false },
        },
      },
    };
  }

  const collectedClueIds = progress.collectedClueIds.includes(exhibit.clue.id)
    ? progress.collectedClueIds
    : [...progress.collectedClueIds, exhibit.clue.id];
  const solvedExhibitIds = [...progress.solvedExhibitIds, exhibitId].sort(
    (left, right) => getExhibit(left).order - getExhibit(right).order,
  );
  const allSolved = solvedExhibitIds.length === totalExhibits;

  return {
    outcome: "correct",
    progress: {
      ...progress,
      collectedClueIds,
      solvedExhibitIds,
      attempts: {
        ...progress.attempts,
        [exhibitId]: { attempts, solved: true, solvedAt: now },
      },
      ...(allSolved ? { completedAt: progress.completedAt ?? now } : {}),
    },
  };
}

export function setQuality(progress: ProgressState, quality: QualityLevel): ProgressState {
  if (!isQualityLevel(quality) || progress.quality === quality) {
    return progress;
  }
  return { ...progress, quality };
}

export function resetProgress(progress: ProgressState, now = Date.now()): ProgressState {
  return {
    ...createInitialProgress(now),
    quality: progress.quality,
  };
}

export function getProgressStats(progress: ProgressState): ProgressStats {
  const validSolved = progress.solvedExhibitIds.filter(isExhibitId);
  const validClues = progress.collectedClueIds.filter((clueId) =>
    Boolean(getExhibitByClueId(clueId)),
  );
  const totalAttempts = exhibitIds.reduce(
    (sum, id) => sum + (progress.attempts[id]?.attempts ?? 0),
    0,
  );
  const solvedCount = Math.min(validSolved.length, totalExhibits);
  const clueCount = Math.min(validClues.length, totalExhibits);
  const allSolved = solvedCount === totalExhibits;
  const answeredAttempts = exhibitIds.reduce((sum, id) => {
    const entry = progress.attempts[id];
    return entry ? sum + Math.max(entry.solved ? 1 : 0, entry.attempts) : sum;
  }, 0);
  const accuracy =
    answeredAttempts > 0
      ? Math.max(0, Math.min(1, solvedCount / answeredAttempts))
      : 0;
  const completionPercent = allSolved
    ? 100
    : Math.round(((solvedCount + clueCount * 0.5) / (totalExhibits * 1.5)) * 100);

  return {
    solvedCount,
    clueCount,
    totalExhibits,
    totalAttempts,
    accuracy,
    allSolved,
    completionPercent,
  };
}

export function getRank(progress: ProgressState): RankInfo | null {
  const stats = getProgressStats(progress);
  if (!stats.allSolved) {
    return null;
  }

  const wrongAnswers = Math.max(0, stats.totalAttempts - totalExhibits);

  if (wrongAnswers === 0) {
    return {
      level: 3,
      title: "Usta Sanat Tarihi Dedektifi",
      description:
        "Üç eseri de ilk bakışta doğru okudun. Kanıtları eksiksiz birleştirdin.",
    };
  }

  if (wrongAnswers <= 2) {
    return {
      level: 2,
      title: "Keskin Gözlemci",
      description:
        "Birkaç yanlış iz olsa da gözlemlerini yeniden değerlendirip vakayı çözdün.",
    };
  }

  return {
    level: 1,
    title: "Azimli Dedektif",
    description:
      "Denemekten vazgeçmedin; her ipucuna geri dönüp doğru çıkarımı buldun.",
  };
}

export function getExhibitStatusLabel(status: StationStatus): string {
  switch (status) {
    case "solved":
      return "Çözüldü";
    case "investigated":
      return "Kanıt toplandı";
    default:
      return "İncelenmeyi bekliyor";
  }
}

export const exhibitsInOrder = caseExhibits;
