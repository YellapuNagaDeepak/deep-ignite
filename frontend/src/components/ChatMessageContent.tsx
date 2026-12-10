import React from "react";

const LIST_STYLE: React.CSSProperties = { marginLeft: 20, marginBottom: 12 };

const parseBold = (text: string) =>
  text
    .split(/\*\*([^*]+)\*\*/g)
    .map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part));

/** Renders the Markdown the AI uses: headers, bold, bullets, numbered lists. */
export default function ChatMessageContent({ content }: { content: string }) {
  const elements: React.ReactNode[] = [];
  let items: string[] = [];
  let ordered = false;
  let start = 1;

  const flushList = () => {
    if (items.length === 0) return;
    const children = items.map((item, i) => <li key={i}>{parseBold(item)}</li>);
    elements.push(
      ordered ? (
        <ol key={elements.length} start={start} style={LIST_STYLE}>{children}</ol>
      ) : (
        <ul key={elements.length} style={LIST_STYLE}>{children}</ul>
      )
    );
    items = [];
  };

  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    const bullet = line.match(/^[*-]\s+(.*)/);
    const numbered = line.match(/^(\d+)\.\s+(.*)/);

    if (bullet || numbered) {
      if (ordered !== Boolean(numbered)) flushList();
      if (items.length === 0) {
        ordered = Boolean(numbered);
        start = numbered ? Number(numbered[1]) : 1;
      }
      items.push(bullet ? bullet[1] : numbered![2]);
      continue;
    }

    flushList();
    if (line === "" || /^(-{3,}|\*{3,})$/.test(line)) continue;

    const header = line.match(/^#{1,6}\s+(.*)/);
    elements.push(
      header ? (
        <h4 key={elements.length} style={{ margin: "12px 0 8px" }}>
          {header[1].replace(/\*\*/g, "")}
        </h4>
      ) : (
        <p key={elements.length} style={{ marginBottom: 10 }}>{parseBold(line)}</p>
      )
    );
  }
  flushList();

  return <div style={{ fontSize: "0.95rem" }}>{elements}</div>;
}
