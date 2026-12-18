import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import FormattedAnswer from "./FormattedAnswer";
import SourceCard from "./SourceCard";

export default function AnswerCard({ entry, onRetry }) {
  const [sourcesOpen, setSourcesOpen] = useState(false);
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

  const handleCopy = async () => {
    if (!entry.answer) return;
    try {
      await navigator.clipboard.writeText(entry.answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleCitationClick = (sourceId) => {
    setSourcesOpen(true);
    setHighlightedSourceId(sourceId);

    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedSourceId(null);
    }, 2000);

    // Wait a frame so collapsible panel mounts before scrolling
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = cardRefs.current[sourceId];
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }, 40);
    });
  };

  const sources = entry.sources || [];

  return (
    <div className="space-y-3 animate-fade-in">
      {/* User Question Bubble */}
      <div className="flex justify-end">
        <div className="max-w-2xl rounded-2xl bg-indigo-50 border border-indigo-100 px-4 py-3 text-sm sm:text-[15px] text-slate-900 leading-relaxed">
          {entry.question}
        </div>
      </div>

      {/* Error State */}
      {entry.error ? (
        <div className="bg-white border border-rose-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-rose-900">
                Could not generate answer
              </p>
              <p className="text-sm text-rose-700 mt-1">{entry.error}</p>
              {onRetry && (
                <button
                  type="button"
                  onClick={() => onRetry(entry.question, entry.top_k)}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-medium hover:bg-rose-100 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Assistant Answer Card */
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2.5">
              {entry.context_sufficient ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Evidence verified</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Insufficient evidence — answer withheld</span>
                </span>
              )}

              <span className="text-xs text-slate-400">
                {entry.latency_ms != null
                  ? `${(entry.latency_ms / 1000).toFixed(2)}s`
                  : "—"}
                {entry.top_k ? ` · top_k=${entry.top_k}` : ""}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy answer to clipboard"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-medium hover:bg-slate-50 hover:text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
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

          <FormattedAnswer
            answer={entry.answer}
            sources={sources}
            onCitationClick={handleCitationClick}
          />

          {sources.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSourcesOpen((prev) => !prev)}
                className="flex items-center justify-between w-full text-left text-xs font-semibold text-slate-700 hover:text-slate-900 py-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <span>Sources ({sources.length})</span>
                {sourcesOpen ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {sourcesOpen && (
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 animate-fade-in">
                  {sources.map((src) => (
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
