// Renders the admin-editable plain text as real elements (never as raw HTML, so no injection is possible).
//   "## Title" -> heading, lines starting with "- " -> list, anything else -> paragraph.
export default function LegalText({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-4 leading-relaxed">
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) {
          const [head, ...rest] = b.split("\n");
          return (
            <section key={i} className="space-y-3">
              <h2 className="font-serif text-2xl text-night mt-6">{head.slice(3)}</h2>
              {rest.length > 0 && <LegalText text={rest.join("\n")} />}
            </section>
          );
        }
        const lines = b.split("\n");
        if (lines.every((l) => l.startsWith("- ")))
          return <ul key={i} className="list-disc ps-6 space-y-1">{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>;
        return <p key={i}>{b}</p>;
      })}
    </div>
  );
}
