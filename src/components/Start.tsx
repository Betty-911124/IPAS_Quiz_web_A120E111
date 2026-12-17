"use client";
import { useState } from "react";

export function Start({ examId }: { examId: string }) {
  const [state, set] = useState("idle");
  async function start() {
    set("busy");
    try {
      const response = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examId }),
      });
      if (!response.ok) throw Error();
      location.assign("/quiz/" + (await response.json()).id);
    } catch {
      set("error");
    }
  }
  return (
    <>
      <button
        className="primary w-full"
        disabled={state === "busy"}
        onClick={start}
      >
        開始測驗
      </button>
      {state === "error" && <p role="alert">無法建立測驗，請重試。</p>}
    </>
  );
}
