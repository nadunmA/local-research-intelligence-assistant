import { useMemo, useState } from "react";
import { ArrowRight, RefreshCw, Search, ServerOff, X } from "lucide-react";
import { formatPaperTitle, getShortPaperLabel } from "../data/papers";

const SORT_OPTIONS = [
  { value: "title", label: "Title" },
  { value: "pages", label: "Pages" },
  { value: "chunks", label: "Chunks" },
];

export default function PapersView({
  papers = [],
  loading = false,
  apiOffline = false,
  onRefresh,
  onAskAboutPaper,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("title");

  const totalPapers = papers.length;
  const totalPages = useMemo(
    () => papers.reduce((sum, p) => sum + (Number(p.page_count) || 0), 0),
    [papers]
  );
  const totalChunks = useMemo(
    () => papers.reduce((sum, p) => sum + (Number(p.chunk_count) || 0), 0),
    [papers]
  );

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = papers.filter((paper) => {
      if (!query) return true;
      const title = formatPaperTitle(
        paper.paper_name,
        paper.paper_title
      ).toLowerCase();
      const filename = String(paper.paper_name || "").toLowerCase();
      return title.includes(query) || filename.includes(query);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "pages") {
        return (b.page_count || 0) - (a.page_count || 0);
      }
      if (sortBy === "chunks") {
        return (b.chunk_count || 0) - (a.chunk_count || 0);
      }
      const titleA = formatPaperTitle(a.paper_name, a.paper_title);
      const titleB = formatPaperTitle(b.paper_name, b.paper_title);
      return titleA.localeCompare(titleB);
    });
  }, [papers, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-white px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Clean Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900">
              Papers
            </h1>
            <p className="text-sm text-neutral-500 mt-1">
              {loading
                ? "Loading collection…"
                : apiOffline
                  ? "Unable to reach the backend."
                  : `${totalPapers} ${totalPapers === 1 ? "paper" : "papers"} · ${totalPages} pages · ${totalChunks} chunks`}
            </p>
          </div>

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh papers"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-600 text-xs font-medium hover:bg-neutral-50 hover:text-neutral-900 disabled:opacity-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          )}
        </div>

        {/* Search & Sort Row */}
        {!loading && !apiOffline && papers.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by title or filename…"
                aria-label="Filter papers"
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-400 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-neutral-400 hover:text-neutral-700 focus:outline-none"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
              {searchQuery && (
                <span className="text-xs text-neutral-500">
                  {filteredAndSorted.length} of {totalPapers}
                </span>
              )}

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort papers"
                className="px-3 py-2 rounded-xl border border-neutral-200 bg-white text-xs font-medium text-neutral-700 focus:outline-none focus:border-neutral-400"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Sort: {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white border border-neutral-200 rounded-xl p-4 animate-pulse space-y-2.5"
              >
                <div className="h-4 w-5/6 bg-neutral-100 rounded" />
                <div className="h-4 w-2/3 bg-neutral-100 rounded" />
                <div className="h-3 w-1/2 bg-neutral-100 rounded mt-3" />
              </div>
            ))}
          </div>
        ) : apiOffline ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center">
            <ServerOff className="h-6 w-6 text-neutral-400 mx-auto mb-2.5" />
            <p className="text-sm font-medium text-neutral-900">
              Backend is offline
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Start the API with{" "}
              <code className="font-mono bg-neutral-50 px-1.5 py-0.5 rounded border border-neutral-200">
                uvicorn src.api.main:app --reload --port 8000
              </code>
            </p>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            )}
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center">
            <p className="text-sm text-neutral-700">
              No papers match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-3 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Clear filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 animate-fade-in">
            {filteredAndSorted.map((paper) => {
              const title = formatPaperTitle(
                paper.paper_name,
                paper.paper_title
              );
              const shortLabel = getShortPaperLabel(
                paper.paper_name,
                paper.paper_title
              );

              return (
                <article
                  key={paper.paper_name}
                  className="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col justify-between hover:border-neutral-300 transition-colors"
                >
                  <h2 className="text-[15px] font-medium text-neutral-900 leading-snug">
                    {title}
                  </h2>

                  <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-3 text-xs text-neutral-500">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="font-mono text-[11px] text-neutral-400 truncate"
                        title={`${paper.paper_name}.pdf`}
                      >
                        {paper.paper_name}.pdf
                      </span>
                      <span className="text-neutral-300">·</span>
                      <span className="shrink-0 tabular-nums">
                        {paper.page_count}p / {paper.chunk_count}c
                      </span>
                    </div>

                    {onAskAboutPaper && (
                      <button
                        type="button"
                        onClick={() =>
                          onAskAboutPaper(
                            `What is the main focus and key findings of "${shortLabel}"?`
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-900 shrink-0 focus:outline-none focus:underline"
                      >
                        <span>Ask</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
