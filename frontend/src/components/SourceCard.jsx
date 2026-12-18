import { useState } from "react";
import { formatPaperTitle } from "../data/papers";

export default function SourceCard({ source, highlighted }) {
  const [expanded, setExpanded] = useState(false);
  const title = formatPaperTitle(source.paper_name, source.paper_title);
  const snippet = source.text || "";
  const canExpand = snippet.length > 160;

  return (
    <div
      id={`source-${source.source_id}-${source.chunk_id}`}
      className={`bg-white rounded-xl border p-3.5 transition-all ${
        highlighted
          ? "border-blue-400 ring-2 ring-blue-500/20"
          : "border-neutral-200 hover:border-neutral-300"
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-start gap-2 min-w-0">
          <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-700 text-[11px] font-semibold shrink-0 mt-0.5">
            {source.source_id}
          </span>
          <p
            className="text-xs font-medium text-neutral-900 line-clamp-2 leading-snug"
            title={title}
          >
            {title}
          </p>
        </div>
        <span className="text-[11px] text-neutral-500 shrink-0 tabular-nums mt-0.5">
          p. {source.page_number}
        </span>
      </div>

      {snippet ? (
        <div className="mt-2">
          <p
            className={`text-xs leading-relaxed text-neutral-600 ${
              expanded ? "" : "line-clamp-2"
            }`}
          >
            {snippet}
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            {canExpand ? (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="text-[11px] font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus:underline"
              >
                {expanded ? "Less" : "More"}
              </button>
            ) : (
              <span />
            )}
            {expanded && (
              <span className="font-mono text-[10px] text-neutral-400 truncate">
                {source.paper_name}.pdf
              </span>
            )}
          </div>
        </div>
      ) : (
        <p className="text-xs text-neutral-400 mt-1">No preview available.</p>
      )}
    </div>
  );
}
