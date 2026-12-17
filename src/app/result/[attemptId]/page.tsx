import { notFound, redirect } from "next/navigation";
import { ReviewList } from "../../../components/ReviewList";
import { db } from "../../../lib/db";
import { elapsed } from "../../../lib/quiz";
import type { Context } from "../../../types/quiz";

export default async function Result({ params }: Context) {
  const a = await db.attempt.findUnique({
    where: { id: (await params).attemptId },
    include: {
      exam: true,
      answers: {
        orderBy: { question: { orderIndex: "asc" } },
        include: { question: true },
      },
    },
  });
  if (!a) notFound();
  if (a.status !== "COMPLETED" || a.score === null || !a.submittedAt)
    redirect("/quiz/" + a.id);
  return (
    <>
      <h1>{a.exam.title}</h1>
      <article>
        <h2 className="text-3xl">
          {a.score} 分　
          <span className="text-lg">
            {a.score >= a.exam.passingScore ? "通過" : "未通過"}
          </span>
        </h2>
        <p>
          答對 {a.correctCount} / {a.totalQuestions} 題 ・ 耗時{" "}
          {elapsed(
            Math.floor(
              (a.submittedAt.getTime() - a.startedAt.getTime()) / 1000,
            ),
          )}{" "}
          ・ 及格 {a.exam.passingScore} 分
        </p>
      </article>
      <ReviewList initial={a.answers} />
    </>
  );
}
