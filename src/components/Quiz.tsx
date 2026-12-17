"use client";
import { useEffect, useState } from "react";
import { choices, type Item } from "../types/quiz";
import { elapsed } from "../lib/quiz";
import { Stem } from "./Stem";

export function Quiz({
  id,
  title,
  initial,
  deadline,
}: {
  id: string;
  title: string;
  initial: Item[];
  deadline: number;
}) {
  const [rows, setRows] = useState(initial);
  const [index, go] = useState(
    Math.max(
      0,
      initial.findIndex((r) => !r.selectedOption),
    ),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [seconds, tick] = useState<number>();
  useEffect(() => {
    const update = () =>
      tick(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [deadline]);
  const done = rows.filter((r) => r.selectedOption).length;
  const { question: q, selectedOption } = rows[index];
  async function send(choice?: (typeof choices)[number]) {
    if (
      busy ||
      (!choice &&
        !confirm("尚有 " + (rows.length - done) + " 題未答，確定交卷？"))
    )
      return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(
        "/api/attempts/" + id + (choice ? "/answers" : "/submit"),
        {
          method: choice ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: choice
            ? JSON.stringify({ questionId: q.id, selectedOption: choice })
            : undefined,
        },
      );
      if (!res.ok) throw Error();
      if (!choice) {
        location.assign("/result/" + id);
        return;
      }
      setRows(
        rows.map((r, i) =>
          i === index ? { ...r, selectedOption: choice } : r,
        ),
      );
    } catch {
      setError("操作未完成，請重新嘗試。");
    }
    setBusy(false);
  }
  return (
    <>
      <h1>{title}</h1>
      <div className="flex justify-between">
        <span>
          已答 {done} / {rows.length}
        </span>
        <span className="font-mono">
          {seconds === 0
            ? "建議時間已到"
            : seconds === undefined
              ? "--:--"
              : elapsed(seconds)}
        </span>
      </div>
      <progress
        aria-label="作答進度"
        className="w-full accent-teal-700 h-2"
        max={rows.length}
        value={done}
      />
      <div className="grid md:grid-cols-[1fr_17rem] gap-5 items-start">
        <article>
          <p className="text-teal-800">第 {index + 1} 題 ・ 單選</p>
          <Stem text={q.content} />
          {choices.map((c) => (
            <button
              key={c}
              className="block w-full text-left py-3"
              disabled={busy}
              aria-pressed={selectedOption === c}
              onClick={() => send(c)}
            >
              {c}　{q[`option${c}`]}
            </button>
          ))}
          <div className="flex justify-between">
            <button disabled={!index || busy} onClick={() => go(index - 1)}>
              上一題
            </button>
            <button
              disabled={index === rows.length - 1 || busy}
              onClick={() => go(index + 1)}
            >
              下一題
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
        </article>
        <aside>
          <h2>題號導覽</h2>
          <div className="grid grid-cols-4 gap-3">
            {rows.map((r, i) => (
              <button
                key={r.id}
                disabled={busy}
                aria-current={i === index ? "step" : undefined}
                aria-label={`第 ${i + 1} 題，${r.selectedOption ? "已答" : "未答"}`}
                className={`px-0 ${r.selectedOption ? "bg-teal-100" : ""} ${i === index ? "ring-2 ring-teal-700" : ""}`}
                onClick={() => go(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <p className="text-sm">綠底已答・白底未答・外框當前題</p>
          <button
            className="primary w-full"
            disabled={busy}
            onClick={() => send()}
          >
            確認交卷
          </button>
        </aside>
      </div>
    </>
  );
}
