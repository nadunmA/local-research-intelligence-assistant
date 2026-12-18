import { useEffect, useState } from "react";
import { BookOpen, FileText, Layers } from "lucide-react";
import { fetchPapers } from "../lib/api";
import { getPaperMeta, PAPER_METADATA } from "../data/papers";
import { CORPUS_STATS } from "../data/evaluation";

const FALLBACK_IDS = Object.keys(PAPER_METADATA);

export default function PapersView() {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiOffline, setApiOffline] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPapers()
      .then((data) => {
        if (!active) return;
        setPapers(data);
        setApiOffline(false);
      })
      .catch(() => {
        if (!active) return;
        setPapers(
          FALLBACK_IDS.map((id) => ({
            paper_name: id,
            page_count: null,
            chunk_count: null,
          }))
        );
        setApiOffline(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const totalPages = papers.some((p) => p.page_count != null)
    ? papers.reduce((sum, p) => sum + (p.page_count || 0), 0)
    : CORPUS_STATS.pages;

  const totalChunks = papers.some((p) => p.chunk_count != null)
    ? papers.reduce((sum, p) => sum + (p.chunk_count || 0), 0)
    : CORPUS_STATS.chunks;

  return (
    <div className="min-h-screen bg-white px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Indexed Research Corpus
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Five peer-reviewed software engineering and LLM research papers indexed in ChromaDB and BM25.
          </p>
        </div>

        {/* Top Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Papers</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">
              {papers.length || CORPUS_STATS.papers}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">PDF Pages</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">
              {totalPages}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Text Chunks</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">
              {totalChunks}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Eval Questions</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">
              {CORPUS_STATS.questionsTotal}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {CORPUS_STATS.answerableQuestions} answerable ·{" "}
              {CORPUS_STATS.unanswerableQuestions} unanswerable
            </p>
          </div>
        </div>

        {apiOffline && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-xs text-amber-800">
            Backend API is currently offline — displaying local paper metadata with fallback counts.
          </div>
        )}

        {/* Paper Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FALLBACK_IDS.map((id) => (
              <div
                key={id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm animate-pulse space-y-3"
              >
                <div className="h-4 w-24 bg-slate-100 rounded" />
                <div className="h-5 w-full bg-slate-100 rounded" />
                <div className="h-4 w-2/3 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
            {papers.map((paper) => {
              const meta = getPaperMeta(paper.paper_name);
              return (
                <article
                  key={paper.paper_name}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-medium ${meta.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                        <span>{meta.shortTitle}</span>
                      </span>
                    </div>

                    <h2 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                      {meta.title}
                    </h2>

                    <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <BookOpen className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{meta.venue}</span>
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-400 truncate mr-2">
                      {paper.paper_name}.pdf
                    </span>
                    <div className="flex items-center gap-3 text-slate-600 font-medium shrink-0">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-slate-400" />
                        {paper.page_count != null ? `${paper.page_count}p` : "—"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5 text-slate-400" />
                        {paper.chunk_count != null ? `${paper.chunk_count}c` : "—"}
                      </span>
                    </div>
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
