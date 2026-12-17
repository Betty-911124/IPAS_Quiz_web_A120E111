import { submit } from "../../../../../lib/data";
import type { Context } from "../../../../../types/quiz";

export async function POST(_: Request, { params }: Context) {
  const result = await submit((await params).attemptId);
  return Response.json(result, { status: result ? 200 : 404 });
}
