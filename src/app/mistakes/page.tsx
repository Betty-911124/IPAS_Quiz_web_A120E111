import { mistakes } from "../../lib/data";
import { ReviewList } from "../../components/ReviewList";

export default async function Notebook() {
  return (
    <>
      <h1>錯題本</h1>
      <ReviewList notebook initial={await mistakes()} />
    </>
  );
}
