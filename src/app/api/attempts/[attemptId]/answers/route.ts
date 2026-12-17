import { db } from "../../../../../lib/db";
import { choices, type Context } from "../../../../../types/quiz";

export async function PATCH(req: Request, { params }: Context) {
  const { attemptId } = await params;
  const { questionId, selectedOption } =
    (await req.json().catch(() => null)) ?? {};
  if (typeof questionId !== "string" || !choices.includes(selectedOption))
    return new Response(null, { status: 400 });
  const saved = await db.attemptAnswer.updateMany({
    where: { attemptId, questionId, attempt: { status: "IN_PROGRESS" } },
    data: { selectedOption },
  });
  return new Response(null, { status: saved.count ? 204 : 409 });
}
