import type { QuizQuestion } from "../types";

export interface QuestionEvaluation {
  /** False when the option id does not belong to the question. */
  valid: boolean;
  correct: boolean;
  explanation: string;
  wrongHint: string;
}

/** Pure evaluator shared by the observatory and the 1937 route mini-games. */
export function evaluateQuestion(question: QuizQuestion, optionId: string): QuestionEvaluation {
  const optionExists = question.options.some((option) => option.id === optionId);
  if (!optionExists) {
    return {
      valid: false,
      correct: false,
      explanation: question.explanation,
      wrongHint: question.wrongHint,
    };
  }
  const correct = optionId === question.correctOptionId;
  return {
    valid: true,
    correct,
    explanation: question.explanation,
    wrongHint: question.wrongHint,
  };
}
