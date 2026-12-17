"use client";
import { useState } from "react";
import { choices, type Review } from "../types/quiz";
import { filterAnswers } from "../lib/quiz";
import { Stem } from "./Stem";

export function ReviewList({
  initial,
  notebook = false,
}: {
  initial: (Review & { count?: number })[];
  notebook?: boolean;
}) {
  const [rows, setRows] = useState(initial);
  const [wrong, setWrong] = useState(false);
  const [error, setError] = useState(false);
  const visible = filterAnswers(rows, wrong);
  async function remove(id: string) {
    setError(false);
    try {
      const res = await fetch("/api/mistakes/" + id, { method: "PATCH" });
      if (!res.ok) throw Error();
      setRows((current) => current.filter((r) => r.questionId !== id));
    } catch {
      setError(true);
    }
  }
  return (
    <>
      {!notebook && (
        <div className="flex gap-2">
          <button aria-pressed={!wrong} onClick={() => setWrong(false)}>
            全部題目
          </button>
          <button aria-pressed={wrong} onClick={() => setWrong(true)}>
            僅看錯題
          </button>
        </div>
      )}
      {error && <p role="alert">無法移除，請再試一次。</p>}
      {!visible.length && <p>目前沒有錯題。</p>}
      {visible.map(({ id, question: q, selectedOption, isCorrect, count }) => (
        <article key={id}>
          <p>
            第 {q.orderIndex} 題 ・{" "}
            {isCorrect ? "答對" : selectedOption ? "答錯" : "未作答"}{" "}
            {notebook && `・ 累計錯誤 ${count} 次`}
          </p>
          <Stem text={q.content} />
          {choices.map((c) => (
            <div
              key={c}
              className={`rounded-lg p-3 ${c === q.correctOption ? "bg-teal-50 text-teal-900" : c === selectedOption ? "bg-red-50 text-red-800" : "bg-slate-50"}`}
            >
              {c}　{q[`option${c}`]}{" "}
              {c === selectedOption && <strong>（你的答案）</strong>}{" "}
              {c === q.correctOption && <strong>（正確答案）</strong>}
            </div>
          ))}
          <div className="border-t pt-4 whitespace-pre-wrap">
            <strong>詳解　</strong>
            {q.explanation}
          </div>
          {notebook && (
            <button onClick={() => remove(q.id)}>移除錯題（已學會）</button>
          )}
        </article>
      ))}
    </>
  );
}
