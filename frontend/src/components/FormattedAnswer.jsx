import { Fragment } from "react";

const TOKEN_REGEX = /(\*\*[^*]+\*\*|\[S\d+\])/g;

function renderInlineTokens(text, validSourceIds, onCitationClick) {
  const parts = text.split(TOKEN_REGEX);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }

    const citationMatch = part.match(/^\[(S\d+)\]$/);
    if (citationMatch) {
      const sourceId = citationMatch[1];
      if (validSourceIds.has(sourceId)) {
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onCitationClick(sourceId)}
            aria-label={`Jump to source ${sourceId}`}
            className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold hover:bg-indigo-100 transition-colors align-baseline focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {sourceId}
          </button>
        );
      }
      return <Fragment key={idx}>{part}</Fragment>;
    }

    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export default function FormattedAnswer({
  answer,
  sources = [],
  onCitationClick,
}) {
  const validSourceIds = new Set(sources.map((s) => s.source_id));
  const lines = (answer || "").split(/\r?\n/);

  const blocks = [];
  let listBuffer = null;

  const flushList = () => {
    if (listBuffer) {
      blocks.push(listBuffer);
      listBuffer = null;
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushList();
      continue;
    }

    const unorderedMatch = trimmed.match(/^[-*•]\s+(.*)$/);
    const orderedMatch = trimmed.match(/^\d+\.\s+(.*)$/);

    if (unorderedMatch) {
      if (!listBuffer || listBuffer.type !== "ul") {
        flushList();
        listBuffer = { type: "ul", items: [] };
      }
      listBuffer.items.push(unorderedMatch[1]);
      continue;
    }

    if (orderedMatch) {
      if (!listBuffer || listBuffer.type !== "ol") {
        flushList();
        listBuffer = { type: "ol", items: [] };
      }
      listBuffer.items.push(orderedMatch[1]);
      continue;
    }

    flushList();
    blocks.push({ type: "p", text: trimmed });
  }
  flushList();

  return (
    <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-slate-700">
      {blocks.map((block, idx) => {
        if (block.type === "ul") {
          return (
            <ul key={idx} className="list-disc pl-5 space-y-1.5">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>
                  {renderInlineTokens(item, validSourceIds, onCitationClick)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={idx} className="list-decimal pl-5 space-y-1.5">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>
                  {renderInlineTokens(item, validSourceIds, onCitationClick)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx}>
            {renderInlineTokens(block.text, validSourceIds, onCitationClick)}
          </p>
        );
      })}
    </div>
  );
}
