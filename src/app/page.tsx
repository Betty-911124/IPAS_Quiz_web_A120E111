import { catalog } from "../lib/data";
import { Start } from "../components/Start";

export default async function Home() {
  const subjects = await catalog();
  return (
    <>
      <h1>選擇練習試卷</h1>
      <div className="grid md:grid-cols-2 gap-5">
        {subjects.map((s) => (
          <article key={s.id}>
            <span className="text-teal-700 font-mono">{s.code}</span>
            <h2>{s.name}</h2>
            {s.exams.map((e) => (
              <section key={e.id} className="border-t pt-4 space-y-4">
                <p>{e.title}</p>
                <p className="text-slate-600">
                  {e._count.questions} 題 ・ 建議 {e.durationMin} 分鐘 ・{" "}
                  {e.passingScore} 分及格
                </p>
                <Start examId={e.id} />
              </section>
            ))}
          </article>
        ))}
      </div>
    </>
  );
}
