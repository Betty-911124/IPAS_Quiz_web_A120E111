import type { Question, AttemptAnswer } from "@prisma/client";
export const choices = ["A", "B", "C", "D"] as const;
export type Item = AttemptAnswer & {
  question: Omit<Question, "correctOption" | "explanation">;
};
export type Review = AttemptAnswer & { question: Question };
export type Context = { params: Promise<{ attemptId: string }> };
