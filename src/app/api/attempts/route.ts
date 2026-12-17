import { db } from "../../../lib/db";

export async function POST(req: Request) {
  const examId = (await req.json().catch(() => null))?.examId;
  if (typeof examId !== "string") return new Response(null, { status: 400 });
  const questions = await db.question.findMany({
    where: { examId },
    select: { id: true },
  });
  if (!questions.length) return new Response(null, { status: 404 });
  const attempt = await db.attempt.create({
    data: {
      examId,
      totalQuestions: questions.length,
      answers: { create: questions.map((q) => ({ questionId: q.id })) },
    },
  });
  return Response.json(attempt, { status: 201 });
}
