import { expect, it } from "vitest";
import { elapsed, filterAnswers } from "../../src/lib/quiz";

it("保留全部或只看錯題", () => {
  const rows = [{ isCorrect: true }, { isCorrect: false }];
  expect(filterAnswers(rows, false)).toEqual(rows);
  expect(filterAnswers(rows, true)).toEqual([rows[1]]);
});
it("時間跨分鐘補零", () => expect(elapsed(3601)).toBe("60:01"));
