import { useEffect, useRef, useState } from "react";
import { ArrowUp, Sparkles, Trash2 } from "lucide-react";
import { askQuestion } from "../lib/api";
import { EXAMPLE_QUESTIONS } from "../data/examples";
import { getPaperMeta } from "../data/papers";
import AnswerCard from "./AnswerCard";
import LoadingSteps from "./LoadingSteps";

const TOP_K_OPTIONS = [5, 8, 10];

export default function AskView({ entries, setEntries }) {
  const [question, setQuestion] = useState("");
  const [topK, setTopK] = useState(8);
  const [isLoading, setIsLoading] = useState(false);

  const textareaRef = useRef(null);
  const threadEndRef = useRef(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries, isLoading]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [question]);

  const submitQuestion = async (rawQuestion, selectedTopK = topK) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isLoading) return;

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setQuestion("");
    setIsLoading(true);

    const pendingEntry = {
      id,
      question: trimmed,
      top_k: selectedTopK,
      loading: true,
    };

    setEntries((prev) => [...prev, pendingEntry]);

    try {
      const data = await askQuestion(trimmed, selectedTopK);
      setEntries((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                id,
                question: data.question,
                answer: data.answer,
                context_sufficient: data.context_sufficient,
                sources: data.sources,
                top_k: data.top_k,
                latency_ms: data.latency_ms,
                loading: false,
              }
            : item
        )
      );
    } catch (error) {
      setEntries((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                id,
                question: trimmed,
                top_k: selectedTopK,
                error: error.message || "Unexpected error while querying backend.",
                loading: false,
              }
            : item
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitQuestion(question, topK);
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] md:min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white px-4 sm:px-8 py-5">
        <div className="max-w-4xl mx-auto flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
              Ask your research papers
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Hybrid BM25 + vector retrieval with evidence-checked, cited answers — 100% local
            </p>
          </div>

          {entries.length > 0 && (
            <button
              type="button"
              onClick={() => setEntries([])}
              disabled={isLoading}
              aria-label="Clear conversation"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-medium hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear chat</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 px-4 sm:px-8 py-6 bg-white">
        <div className="max-w-4xl mx-auto">
          {entries.length === 0 ? (
            <div className="py-6 sm:py-10 space-y-6 animate-fade-in">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-2 text-indigo-600 text-xs font-semibold uppercase tracking-wider mb-2">
                  <Sparkles className="h-4 w-4" />
                  <span>Try an evaluation prompt</span>
                </div>
                <p className="text-sm text-slate-600">
                  Select a sample question from the benchmark corpus or test how the verifier handles an unanswerable question.
                </p>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {EXAMPLE_QUESTIONS.map((example) => {
                    const isUnanswerable = example.type === "unanswerable";
                    const paperMeta = example.paperId
                      ? getPaperMeta(example.paperId)
                      : null;

                    return (
                      <button
                        key={example.id}
                        type="button"
                        onClick={() => submitQuestion(example.question, topK)}
                        disabled={isLoading}
                        className="text-left bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm rounded-2xl p-4 transition-all group focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                            {example.label}
                          </span>
                          {isUnanswerable ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-medium">
                              Unanswerable test
                            </span>
                          ) : (
                            <span
                              className={`px-2 py-0.5 rounded-full border text-[11px] font-medium ${paperMeta.badgeClass}`}
                            >
                              {paperMeta.shortTitle}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                          {example.question}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 pb-4">
              {entries.map((entry) =>
                entry.loading ? (
                  <div key={entry.id} className="space-y-3">
                    <div className="flex justify-end">
                      <div className="max-w-2xl rounded-2xl bg-indigo-50 border border-indigo-100 px-4 py-3 text-sm sm:text-[15px] text-slate-900 leading-relaxed">
                        {entry.question}
                      </div>
                    </div>
                    <LoadingSteps />
                  </div>
                ) : (
                  <AnswerCard
                    key={entry.id}
                    entry={entry}
                    onRetry={(q, k) => submitQuestion(q, k)}
                  />
                )
              )}
              <div ref={threadEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Composer */}
      <div className="sticky bottom-0 z-10 border-t border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-8 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-3 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
            <textarea
              ref={textareaRef}
              rows={1}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about the 5 indexed papers..."
              aria-label="Research question input"
              className="w-full resize-none bg-white text-sm sm:text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none px-1.5 py-1 max-h-40"
            />

            <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500">
                  Retrieve top_k:
                </span>
                <div
                  className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5"
                  role="group"
                  aria-label="Select top_k chunks"
                >
                  {TOP_K_OPTIONS.map((val) => {
                    const selected = topK === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setTopK(val)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          selected
                            ? "bg-indigo-600 text-white"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
                <span className="hidden sm:inline text-xs text-slate-400">
                  Enter to send · Shift+Enter for new line
                </span>
              </div>

              <button
                type="button"
                onClick={() => submitQuestion(question, topK)}
                disabled={isLoading || !question.trim()}
                aria-label="Send question"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-medium hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <span>Send</span>
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
