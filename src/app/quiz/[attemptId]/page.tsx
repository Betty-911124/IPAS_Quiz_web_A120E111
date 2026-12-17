import { readAttempt } from "../../../lib/data";
import { notFound, redirect } from "next/navigation";
import { Quiz } from "../../../components/Quiz";
import type { Context } from "../../../types/quiz";

export default async function Page({ params }: Context) {
  const a = await readAttempt((await params).attemptId);
  if (!a) notFound();
  if (a.status === "COMPLETED") redirect("/result/" + a.id);
  return (
    <Quiz
      id={a.id}
      title={a.exam.title}
      initial={a.answers}
      deadline={a.startedAt.getTime() + 60000 * a.exam.durationMin}
    />
  );
}
