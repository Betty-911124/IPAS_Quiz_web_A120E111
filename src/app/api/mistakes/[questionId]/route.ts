import { db } from "../../../../lib/db";
export async function PATCH(
  _: Request,
  { params }: { params: Promise<{ questionId: string }> },
) {
  const { questionId } = await params;
  await db.attemptAnswer.updateMany({
    where: { questionId, isBookmarked: true },
    data: { isBookmarked: false },
  });
  return new Response(null, { status: 204 });
}
