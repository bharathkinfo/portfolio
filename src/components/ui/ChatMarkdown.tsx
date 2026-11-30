import React from "react";

// Minimal, safe markdown for chat replies: **bold**, *italic*, `code`,
// [links](https://…), bare URLs and "- " / "* " / "1. " bullet lists.
// Renders React nodes only — never injects HTML.

const INLINE_RE =
  /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s)]+|\*[^*\s][^*]*\*)/g;

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  return text.split(INLINE_RE).map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={key} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`"))
      return <code key={key} className="px-1 py-0.5 rounded bg-ink/[0.06] font-mono text-[0.85em]">{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link)
      return <a key={key} href={link[2]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-80">{link[1]}</a>;
    if (/^https?:\/\//.test(part)) {
      const m = part.match(/^(https?:\/\/[^\s]+?)([.,!?;:]+)$/);
      const href = m ? m[1] : part;
      const trailing = m ? m[2] : "";
      return (
        <React.Fragment key={key}>
          <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 break-all hover:opacity-80">{href}</a>
          {trailing}
        </React.Fragment>
      );
    }
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*"))
      return <em key={key}>{part.slice(1, -1)}</em>;
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export default function ChatMarkdown({ content }: { content: string }) {
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];

  const flushList = () => {
    if (!list.length) return;
    const items = list;
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="list-disc pl-4 space-y-1">
        {items.map((item, i) => (
          <li key={i}>{renderInline(item, `li-${blocks.length}-${i}`)}</li>
        ))}
      </ul>
    );
    list = [];
  };

  content.split("\n").forEach((rawLine, idx) => {
    const line = rawLine.trimEnd();
    const bullet = line.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)$/);
    if (bullet) {
      list.push(bullet[1]);
      return;
    }
    flushList();
    if (line.trim()) blocks.push(<p key={`p-${idx}`}>{renderInline(line, `p-${idx}`)}</p>);
  });
  flushList();

  return <div className="space-y-2 leading-relaxed">{blocks}</div>;
}
