import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, RotateCcw } from "lucide-react";
import FormattedAnswer from "./FormattedAnswer";
import SourceCard from "./SourceCard";

function extractCitedIds(answerText) {
  const ids = new Set();
  if (!answerText) return ids;
  const regex = /\[(S\d+)\]/g;
  let match = regex.exec(answerText);
  while (match !== null) {
    ids.add(match[1]);
    match = regex.exec(answerText);
  }
  return ids;
}

export default function AnswerCard({ entry, onRetry }) {
  const [otherOpen, setOtherOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [highlightedSourceId, setHighlightedSourceId] = useState(null);
  const highlightTimerRef = useRef(null);
  const cardRefs = useRef({});

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const sources = entry.sources || [];

  const { citedSources, otherSources, citedIdSet } = useMemo(() => {
    const citedSet = extractCitedIds(entry.answer);
    const cited = [];
    const other = [];
    for (const src of sources) {
      if (citedSet.has(src.source_id)) {
        cited.push(src);
      } else {
        other.push(src);
      }
    }
    return {
      citedSources: cited,
      otherSources: other,
      citedIdSet: citedSet,
    };
  }, [sources, entry.answer]);

  const handleCopy = async () => {
    if (!entry.answer) return;
    try {
      await navigator.clipboard.writeText(entry.answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleCitationClick = (sourceId) => {
    if (!citedIdSet.has(sourceId)) {
      setOtherOpen(true);
    }
    setHighlightedSourceId(sourceId);

    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedSourceId(null);
    }, 2000);

    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = cardRefs.current[sourceId];
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }, 40);
    });
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* User Question */}
      <div className="flex justify-end">
        <div className="max-w-2xl rounded-2xl bg-neutral-100 px-4 py-2.5 text-[15px] text-neutral-900 leading-relaxed">
          {entry.question}
        </div>
      </div>

      {/* Error State */}
      {entry.error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
          <p className="text-sm font-medium text-rose-900">
            Could not generate an answer
          </p>
          <p className="text-xs text-rose-700 mt-1">{entry.error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={() => onRetry(entry.question, entry.top_k)}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-white text-rose-700 text-xs font-medium hover:bg-rose-50 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500/30"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      ) : (
        /* Clean White Answer Block */
        <div className="pb-6 border-b border-neutral-100">
          <FormattedAnswer
            answer={entry.answer}
            sources={sources}
            onCitationClick={handleCitationClick}
          />

          {/* Quiet Status & Copy Row */}
          <div className="mt-4 flex items-center justify-between gap-3 text-xs text-neutral-500">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    entry.context_sufficient ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                <span>
                  {entry.context_sufficient
                    ? "Verified from sources"
                    : "Not enough evidence"}
                </span>
              </span>
              {entry.latency_ms != null && (
                <span className="text-neutral-400 tabular-nums">
                  {(entry.latency_ms / 1000).toFixed(1)}s
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy answer"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Cited Sources (shown first when available) */}
          {citedSources.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-medium text-neutral-500 mb-2">
                Cited sources ({citedSources.length})
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {citedSources.map((src) => (
                  <div
                    key={`${src.source_id}-${src.chunk_id}`}
                    ref={(el) => {
                      cardRefs.current[src.source_id] = el;
                    }}
                  >
                    <SourceCard
                      source={src}
                      highlighted={highlightedSourceId === src.source_id}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Other Retrieved Chunks (collapsed by default) */}
          {otherSources.length > 0 && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setOtherOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-800 py-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <span>
                  {citedSources.length > 0
                    ? `${otherOpen ? "Hide" : "Show"} ${otherSources.length} other retrieved ${otherSources.length === 1 ? "chunk" : "chunks"}`
                    : `${otherOpen ? "Hide" : "Show"} ${otherSources.length} retrieved ${otherSources.length === 1 ? "chunk" : "chunks"}`}
                </span>
                {otherOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>

              {otherOpen && (
                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2.5 animate-fade-in">
                  {otherSources.map((src) => (
                    <div
                      key={`${src.source_id}-${src.chunk_id}`}
                      ref={(el) => {
                        cardRefs.current[src.source_id] = el;
                      }}
                    >
                      <SourceCard
                        source={src}
                        highlighted={highlightedSourceId === src.source_id}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
