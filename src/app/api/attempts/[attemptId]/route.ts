import { readAttempt } from "../../../../lib/data";
import type { Context } from "../../../../types/quiz";

export async function GET(_: Request, { params }: Context) {
  const result = await readAttempt((await params).attemptId);
  return Response.json(result, { status: result ? 200 : 404 });
}
