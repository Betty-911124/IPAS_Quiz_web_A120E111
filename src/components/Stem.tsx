export function Stem({ text }: { text: string }) {
  return (
    <div className="whitespace-pre-wrap break-words text-lg font-medium">
      {text.split("```").map((s, i) =>
        i % 2 ? (
          <pre key={i}>
            <code>{s.replace(/^\w*\r?\n/, "")}</code>
          </pre>
        ) : (
          s
        ),
      )}
    </div>
  );
}
