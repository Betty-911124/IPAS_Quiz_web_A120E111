import { it, expect, beforeAll, afterAll, vi } from "vitest";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { tmpdir } from "node:os";
import type { Review } from "../../src/types/quiz";

const dir = mkdtempSync(resolve(tmpdir(), "ipas-"));
const schema = resolve(dir, "schema.prisma");
vi.stubEnv(
  "QUIZ_TEST_URL",
  "file:" + resolve(dir, "dev.db").replaceAll("\\", "/"),
);
const { db } = await import("../../src/lib/db");
const { catalog } = await import("../../src/lib/data");
const { POST: start } = await import("../../src/app/api/attempts/route");
const { GET: read } =
  await import("../../src/app/api/attempts/[attemptId]/route");
const { PATCH: save } =
  await import("../../src/app/api/attempts/[attemptId]/answers/route");
const { POST: submit } =
  await import("../../src/app/api/attempts/[attemptId]/submit/route");
const { GET: list } = await import("../../src/app/api/mistakes/route");
const { PATCH: remove } =
  await import("../../src/app/api/mistakes/[questionId]/route");

beforeAll(() => {
  writeFileSync(schema, readFileSync("prisma/schema.prisma"));
  const run = (...args: string[]) => execFileSync(process.execPath, args);
  run(
    "node_modules/prisma/build/index.js",
    "db",
    "push",
    "--schema",
    schema,
    "--skip-generate",
  );
  for (let i = 0; i < 2; i++) run("--import", "tsx", "prisma/seed.ts");
}, 60000);
afterAll(async () => {
  await db.$disconnect();
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

function request(body: unknown = {}, method = "POST") {
  return new Request("http://localhost/api", {
    method,
    body: JSON.stringify(body),
  });
}
async function begin() {
  const exam = (await catalog())[0].exams[0];
  const res = await start(request({ examId: exam.id }));
  expect(res.status).toBe(201);
  const { id, status } = await res.json();
  expect(status).toBe("IN_PROGRESS");
  return { params: Promise.resolve({ attemptId: id }) };
}
it("重複播種仍為兩科、兩卷、十道完整題目", async () => {
  const subjects = await catalog();
  expect(subjects).toHaveLength(2);
  expect(subjects.map((s) => s.exams.length)).toEqual([1, 1]);
  const questions = await db.question.findMany({
    include: { exam: { include: { subject: true } } },
  });
  expect(questions).toHaveLength(10);
  for (const q of questions) {
    expect(
      [
        q.exam.subject.name,
        q.content,
        q.optionA,
        q.optionB,
        q.optionC,
        q.optionD,
        q.explanation,
      ].every(Boolean),
    ).toBe(true);
    expect(q.correctOption).toMatch(/^[ABCD]$/);
  }
});
it("進行中不洩漏答案或詳解", async () => {
  const res = await read(new Request("http://localhost"), await begin());
  expect(res.status).toBe(200);
  const data = await res.json();
  expect(data.answers).toHaveLength(6);
  expect(JSON.stringify(data)).not.toMatch(/correctOption|explanation/);
});
it("作答、重讀、部分漏答、精確計分與交卷後鎖定", async () => {
  const ctx = await begin();
  const { attemptId } = await ctx.params;
  const rows = async () =>
    db.attemptAnswer.findMany({
      where: { attemptId },
      orderBy: { question: { orderIndex: "asc" } },
      include: { question: true },
    });
  const [a, b] = await rows();
  const patch = (questionId: string, selectedOption: string) =>
    save(request({ questionId, selectedOption }, "PATCH"), ctx);
  expect((await patch(a.questionId, "X")).status).toBe(400);
  expect((await patch(a.questionId, a.question.correctOption)).status).toBe(
    204,
  );
  expect((await patch(b.questionId, "A")).status).toBe(204);
  expect(
    (await (await read(request(), ctx)).json()).answers[0].selectedOption,
  ).toBe("A");
  const result = await (await submit(request(), ctx)).json();
  expect(result).toMatchObject({
    score: 16.7,
    correctCount: 1,
    status: "COMPLETED",
  });
  expect(result.submittedAt).toBeTruthy();
  expect((await rows()).map((r) => [r.isCorrect, r.isBookmarked])).toEqual([
    [true, false],
    ...Array(5).fill([false, true]),
  ]);
  expect((await patch(a.questionId, "B")).status).toBe(409);
  expect(await (await submit(request(), ctx)).json()).toEqual(result);
});
it("同題多次錯誤顯示最新選擇與次數，移除涵蓋所有歷史標記", async () => {
  await db.attemptAnswer.updateMany({ data: { isBookmarked: false } });
  const q = await db.question.findFirstOrThrow({
    where: { orderIndex: 1, exam: { subject: { code: "AI-BASIC" } } },
  });
  for (const selectedOption of ["B", "C"]) {
    const ctx = await begin();
    await save(request({ questionId: q.id, selectedOption }, "PATCH"), ctx);
    await submit(request(), ctx);
  }
  const get = async () =>
    ((await (await list()).json()) as Review[]).filter(
      (r) => r.questionId === q.id,
    );
  expect(await get()).toMatchObject([{ selectedOption: "C", count: 2 }]);
  await remove(request({}, "PATCH"), {
    params: Promise.resolve({ questionId: q.id }),
  });
  expect(await get()).toEqual([]);
});
