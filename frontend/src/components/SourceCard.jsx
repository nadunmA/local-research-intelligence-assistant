import { useState } from "react";
import { getPaperMeta } from "../data/papers";

export default function SourceCard({ source, highlighted }) {
  const [expanded, setExpanded] = useState(false);
  const meta = getPaperMeta(source.paper_name);
  const snippet = source.text || "";
  const canExpand = snippet.length > 180;

  return (
    <div
      id={`source-${source.source_id}-${source.chunk_id}`}
      className={`bg-white rounded-xl border p-3.5 transition-all ${
        highlighted
          ? "border-indigo-500 ring-2 ring-indigo-500/30 shadow-sm"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-indigo-600 text-white text-xs font-semibold shrink-0">
            {source.source_id}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-xs font-medium truncate ${meta.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
            <span className="truncate">{meta.shortTitle}</span>
          </span>
        </div>
        <span className="text-xs font-medium text-slate-600 shrink-0">
          Page {source.page_number}
        </span>
      </div>

      <p className="font-mono text-[11px] text-slate-400 mb-2 truncate">
        {source.chunk_id}
      </p>

      {snippet ? (
        <div>
          <p
            className={`text-xs leading-relaxed text-slate-600 ${
              expanded ? "" : "line-clamp-3"
            }`}
          >
            {snippet}
          </p>
          {canExpand && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus:underline"
            >
              {expanded ? "Show less" : "Show more"}
            </button>
          )}
        </div>
      ) : (
        <p className="text-xs italic text-slate-400">
          Snippet unavailable for this chunk.
        </p>
      )}
    </div>
  );
}
