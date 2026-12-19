import { describe, expect, it } from "vitest";

import { caseExhibits, exhibitIds, getExhibit } from "../data/case";
import {
  collectClue,
  createInitialProgress,
  getExhibitStatus,
  getProgressStats,
  getRank,
  getStationStatuses,
  parseProgress,
  resetProgress,
  sanitizeProgress,
  serializeProgress,
  setQuality,
  submitAnswer,
} from "./progress";

const NOW = 1_750_000_000_000;

describe("progress lifecycle", () => {
  it("starts empty with three exhibits to solve", () => {
    const progress = createInitialProgress(NOW);
    const stats = getProgressStats(progress);

    expect(progress.startedAt).toBe(NOW);
    expect(progress.collectedClueIds).toEqual([]);
    expect(progress.solvedExhibitIds).toEqual([]);
    expect(stats).toMatchObject({
      solvedCount: 0,
      clueCount: 0,
      totalExhibits: 3,
      totalAttempts: 0,
      allSolved: false,
      accuracy: 0,
      completionPercent: 0,
    });
    expect(getRank(progress)).toBeNull();
  });

  it("collects a clue idempotently and marks the exhibit as investigated", () => {
    const initial = createInitialProgress(NOW);
    const once = collectClue(initial, "mona-lisa");
    const twice = collectClue(once, "mona-lisa");

    expect(once.collectedClueIds).toEqual(["clue-mona-lisa"]);
    expect(twice).toBe(once);
    expect(getExhibitStatus(once, "mona-lisa")).toBe("investigated");
    expect(getExhibitStatus(once, "nefertiti")).toBe("locked");
  });

  it("ignores unknown exhibit ids at runtime", () => {
    const initial = createInitialProgress(NOW);
    const result = collectClue(initial, "unknown" as never);
    expect(result).toBe(initial);
  });

  it("rejects unknown options without changing progress", () => {
    const initial = createInitialProgress(NOW);
    const result = submitAnswer(initial, "mona-lisa", "z", NOW);
    expect(result.outcome).toBe("invalid");
    expect(result.progress).toBe(initial);
  });

  it("counts wrong answers and allows retry", () => {
    const initial = collectClue(createInitialProgress(NOW), "mona-lisa");
    const wrong = submitAnswer(initial, "mona-lisa", "a", NOW + 10);

    expect(wrong.outcome).toBe("incorrect");
    expect(wrong.progress.attempts["mona-lisa"]).toEqual({
      attempts: 1,
      solved: false,
    });
    expect(wrong.progress.solvedExhibitIds).toEqual([]);
    expect(getExhibitStatus(wrong.progress, "mona-lisa")).toBe("investigated");

    const right = submitAnswer(wrong.progress, "mona-lisa", "b", NOW + 20);
    expect(right.outcome).toBe("correct");
    expect(right.progress.attempts["mona-lisa"]).toEqual({
      attempts: 2,
      solved: true,
      solvedAt: NOW + 20,
    });
    expect(right.progress.solvedExhibitIds).toEqual(["mona-lisa"]);
  });

  it("auto-collects the clue when an answer is submitted correctly", () => {
    const initial = createInitialProgress(NOW);
    const result = submitAnswer(initial, "nefertiti", "b", NOW);
    expect(result.outcome).toBe("correct");
    expect(result.progress.collectedClueIds).toEqual(["clue-nefertiti"]);
  });

  it("treats a repeated answer on a solved exhibit as already-solved", () => {
    const solved = submitAnswer(createInitialProgress(NOW), "nefertiti", "b", NOW).progress;
    const repeat = submitAnswer(solved, "nefertiti", "a", NOW + 100);
    expect(repeat.outcome).toBe("already-solved");
    expect(repeat.progress).toBe(solved);
  });

  it("sets completedAt only when all exhibits are solved, regardless of order", () => {
    let progress = createInitialProgress(NOW);
    progress = submitAnswer(progress, "impression-sunrise", "a", NOW + 1).progress;
    progress = submitAnswer(progress, "nefertiti", "b", NOW + 2).progress;
    expect(progress.completedAt).toBeUndefined();
    expect(getRank(progress)).toBeNull();

    progress = submitAnswer(progress, "mona-lisa", "b", NOW + 3).progress;
    expect(progress.completedAt).toBe(NOW + 3);
    expect(progress.solvedExhibitIds).toEqual([
      "nefertiti",
      "mona-lisa",
      "impression-sunrise",
    ]);
    expect(getRank(progress)?.level).toBe(3);
    expect(getProgressStats(progress)).toMatchObject({
      solvedCount: 3,
      clueCount: 3,
      allSolved: true,
      completionPercent: 100,
      accuracy: 1,
    });
  });

  it("ranks by the number of wrong attempts", () => {
    let perfect = createInitialProgress(NOW);
    for (const exhibit of caseExhibits) {
      perfect = submitAnswer(perfect, exhibit.id, exhibit.question.correctOptionId, NOW).progress;
    }
    expect(getRank(perfect)?.title).toBe("Usta Sanat Tarihi Dedektifi");

    let sharp = createInitialProgress(NOW);
    sharp = submitAnswer(sharp, "nefertiti", "a", NOW).progress;
    sharp = submitAnswer(sharp, "nefertiti", "b", NOW).progress;
    sharp = submitAnswer(sharp, "mona-lisa", "b", NOW).progress;
    sharp = submitAnswer(sharp, "impression-sunrise", "b", NOW).progress;
    sharp = submitAnswer(sharp, "impression-sunrise", "a", NOW).progress;
    expect(getRank(sharp)?.title).toBe("Keskin Gözlemci");

    let persistent = createInitialProgress(NOW);
    persistent = submitAnswer(persistent, "nefertiti", "a", NOW).progress;
    persistent = submitAnswer(persistent, "nefertiti", "c", NOW).progress;
    persistent = submitAnswer(persistent, "nefertiti", "b", NOW).progress;
    persistent = submitAnswer(persistent, "mona-lisa", "c", NOW).progress;
    persistent = submitAnswer(persistent, "mona-lisa", "b", NOW).progress;
    persistent = submitAnswer(persistent, "impression-sunrise", "a", NOW).progress;
    expect(getRank(persistent)?.title).toBe("Azimli Dedektif");
  });

  it("returns station statuses for the 3D engine", () => {
    let progress = collectClue(createInitialProgress(NOW), "nefertiti");
    progress = submitAnswer(progress, "mona-lisa", "b", NOW).progress;
    expect(getStationStatuses(progress)).toEqual({
      nefertiti: "investigated",
      "mona-lisa": "solved",
      "impression-sunrise": "locked",
    });
  });
});

describe("persistence", () => {
  it("round-trips a valid progress object", () => {
    const progress = submitAnswer(
      collectClue(createInitialProgress(NOW), "impression-sunrise"),
      "impression-sunrise",
      "a",
      NOW + 5,
    ).progress;
    const restored = parseProgress(serializeProgress(progress), NOW + 10);
    expect(restored).toEqual(progress);
  });

  it("falls back safely for missing, malformed, and wrong-typed data", () => {
    expect(parseProgress(null, NOW)).toEqual(createInitialProgress(NOW));
    expect(parseProgress("{not-json", NOW)).toEqual(createInitialProgress(NOW));
    expect(parseProgress("null", NOW)).toEqual(createInitialProgress(NOW));
    expect(parseProgress("42", NOW)).toEqual(createInitialProgress(NOW));
  });

  it("drops unknown ids, duplicates, and invalid attempts", () => {
    const restored = sanitizeProgress(
      {
        version: 99,
        startedAt: -5,
        collectedClueIds: ["clue-nefertiti", "clue-nefertiti", "clue-fake", 3],
        solvedExhibitIds: ["mona-lisa", "ghost", "mona-lisa"],
        attempts: {
          "mona-lisa": { attempts: -4, solved: true, solvedAt: "yesterday" },
          ghost: { attempts: 50, solved: true },
        },
        quality: "ultra",
      },
      NOW,
    );

    expect(restored.startedAt).toBe(NOW);
    expect(restored.collectedClueIds).toEqual(["clue-nefertiti", "clue-mona-lisa"]);
    expect(restored.solvedExhibitIds).toEqual(["mona-lisa"]);
    expect(restored.attempts["mona-lisa"]).toEqual({
      attempts: 1,
      solved: true,
      solvedAt: NOW,
    });
    expect(Object.keys(restored.attempts)).toEqual(["mona-lisa"]);
    expect(restored.quality).toBe("balanced");
    expect(restored.version).toBe(1);
  });

  it("self-heals solved exhibits that are missing their clue or attempt", () => {
    const restored = sanitizeProgress(
      {
        startedAt: NOW,
        solvedExhibitIds: ["nefertiti", "mona-lisa", "impression-sunrise"],
        collectedClueIds: [],
        attempts: {},
        quality: "high",
      },
      NOW,
    );

    expect(restored.collectedClueIds).toEqual([
      "clue-nefertiti",
      "clue-mona-lisa",
      "clue-impression-sunrise",
    ]);
    expect(restored.completedAt).toBe(NOW);
    expect(restored.quality).toBe("high");
    for (const id of exhibitIds) {
      expect(restored.attempts[id]?.solved).toBe(true);
    }
  });

  it("keeps quality on reset but clears case progress", () => {
    let progress = setQuality(createInitialProgress(NOW), "high");
    progress = submitAnswer(progress, "nefertiti", "b", NOW + 1).progress;
    const reset = resetProgress(progress, NOW + 50);

    expect(reset.quality).toBe("high");
    expect(reset.solvedExhibitIds).toEqual([]);
    expect(reset.collectedClueIds).toEqual([]);
    expect(reset.attempts).toEqual({});
    expect(reset.completedAt).toBeUndefined();
  });

  it("keeps every case exhibit internally consistent", () => {
    const exhibitIdSet = new Set<string>();
    const clueIdSet = new Set<string>();
    const badgeIdSet = new Set<string>();

    for (const exhibit of caseExhibits) {
      expect(exhibitIdSet.has(exhibit.id)).toBe(false);
      expect(clueIdSet.has(exhibit.clue.id)).toBe(false);
      expect(badgeIdSet.has(exhibit.badge.id)).toBe(false);
      exhibitIdSet.add(exhibit.id);
      clueIdSet.add(exhibit.clue.id);
      badgeIdSet.add(exhibit.badge.id);

      expect(exhibit.image.startsWith("/artworks/")).toBe(true);
      expect(exhibit.observations.length).toBeGreaterThanOrEqual(3);
      expect(exhibit.question.options.length).toBeGreaterThanOrEqual(3);
      expect(
        exhibit.question.options.some(
          (option) => option.id === exhibit.question.correctOptionId,
        ),
      ).toBe(true);
      expect(getExhibit(exhibit.id)).toBe(exhibit);
    }
  });
});
