import { db } from "./db";
import { grade } from "./quiz";

export const catalog = () =>
  db.subject.findMany({
    orderBy: { code: "asc" },
    include: {
      exams: { include: { _count: { select: { questions: true } } } },
    },
  });

export async function readAttempt(id: string) {
  const attempt = await db.attempt.findUnique({
    where: { id },
    include: { exam: true },
  });
  if (!attempt) return null;
  const answers = await db.attemptAnswer.findMany({
    where: { attemptId: id },
    orderBy: { question: { orderIndex: "asc" } },
    include: {
      question: {
        select: {
          id: true,
          examId: true,
          orderIndex: true,
          content: true,
          categoryTag: true,
          optionA: true,
          optionB: true,
          optionC: true,
          optionD: true,
        },
      },
    },
  });
  return { ...attempt, answers };
}

export function submit(id: string) {
  return db.$transaction(async (tx) => {
    const submittedAt = new Date();
    const claim = await tx.attempt.updateMany({
      where: { id, status: "IN_PROGRESS" },
      data: { status: "COMPLETED", submittedAt },
    });
    if (!claim.count) return tx.attempt.findUnique({ where: { id } });
    const rows = await tx.attemptAnswer.findMany({
      where: { attemptId: id },
      include: { question: true },
    });
    const { marks, ...summary } = grade(rows);
    for (const { id: answerId, ...data } of marks) {
      await tx.attemptAnswer.update({ where: { id: answerId }, data });
    }
    return tx.attempt.update({ where: { id }, data: summary });
  });
}

export async function mistakes() {
  const rows = await db.attemptAnswer.findMany({
    where: { isBookmarked: true, attempt: { status: "COMPLETED" } },
    include: { question: true, attempt: { select: { submittedAt: true } } },
    orderBy: [{ attempt: { submittedAt: "desc" } }, { id: "desc" }],
  });
  const latest = new Map<string, (typeof rows)[number] & { count: number }>();
  for (const row of rows) {
    const entry = latest.get(row.questionId);
    if (entry) entry.count++;
    else latest.set(row.questionId, { ...row, count: 1 });
  }
  return Array.from(latest.values());
}
