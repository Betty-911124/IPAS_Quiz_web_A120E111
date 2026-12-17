import type { Review } from "../types/quiz";

export function grade(
  rows: Pick<Review, "question" | "selectedOption" | "id">[],
) {
  if (!rows.length) throw Error("空白試卷");
  const marks = rows.map(({ id, question, selectedOption }) => {
    const isCorrect = selectedOption === question.correctOption;
    return { id, isCorrect, isBookmarked: !isCorrect };
  });
  const correctCount = marks.filter((m) => m.isCorrect).length;
  return {
    marks,
    correctCount,
    score: Math.round((correctCount / rows.length) * 100 * 10) / 10,
  };
}

export function filterAnswers<T extends { isCorrect: boolean | null }>(
  rows: T[],
  wrong: boolean,
) {
  return wrong ? rows.filter((a) => a.isCorrect === false) : rows;
}

export function elapsed(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
