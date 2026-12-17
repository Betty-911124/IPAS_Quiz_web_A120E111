import { mistakes } from "../../../lib/data";
export async function GET() {
  return Response.json(await mistakes());
}
