import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUp, RotateCcw } from "lucide-react";
import { askQuestion } from "../lib/api";
import { EXAMPLE_QUESTIONS } from "../data/examples";
import AnswerCard from "./AnswerCard";
import LoadingSteps from "./LoadingSteps";

const CONTEXT_OPTIONS = [5, 8, 10];

export default function AskView({
  entries,
  setEntries,
  paperCount = 0,
  prefillQuestion = "",
  onConsumedPrefill,
}) {
  const [question, setQuestion] = useState("");
  const [topK, setTopK] = useState(8);
  const [isLoading, setIsLoading] = useState(false);

  const textareaRef = useRef(null);
  const threadEndRef = useRef(null);

  useEffect(() => {
    if (prefillQuestion) {
      setQuestion(prefillQuestion);
      onConsumedPrefill?.();
      textareaRef.current?.focus();
    }
  }, [prefillQuestion, onConsumedPrefill]);

  useEffect(() => {
    if (entries.length > 0 || isLoading) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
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
                error: error.message || "Unable to reach the backend.",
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

  const placeholderText =
    paperCount > 0
      ? `Ask across ${paperCount} research papers…`
      : "Ask a question…";

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] md:min-h-screen bg-white">
      {/* Minimal top bar only when conversation has started */}
      {entries.length > 0 && (
        <div className="border-b border-neutral-200 bg-white px-4 sm:px-8 py-3">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">
              {paperCount > 0 ? `${paperCount} papers indexed` : "Research Q&A"}
            </span>
            <button
              type="button"
              onClick={() => setEntries([])}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 disabled:opacity-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New chat</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 px-4 sm:px-8 py-6 bg-white flex flex-col">
        <div className="max-w-3xl w-full mx-auto flex-1 flex flex-col">
          {entries.length === 0 ? (
            <div className="my-auto py-8 sm:py-12 animate-fade-in">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">
                Ask your papers
              </h1>
              <p className="text-sm text-neutral-500 mt-1.5">
                {paperCount > 0
                  ? `Search and get cited answers across ${paperCount} indexed papers.`
                  : "Search and get cited answers from your local paper collection."}
              </p>

              <div className="mt-7 divide-y divide-neutral-100 border-t border-b border-neutral-100">
                {EXAMPLE_QUESTIONS.map((example) => (
                  <button
                    key={example.id}
                    type="button"
                    onClick={() => submitQuestion(example.question, topK)}
                    disabled={isLoading}
                    className="w-full py-3 px-2 -mx-2 rounded-lg flex items-center justify-between gap-4 text-left hover:bg-neutral-50 transition-colors group focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  >
                    <span className="text-sm text-neutral-700 group-hover:text-neutral-900">
                      {example.question}
                    </span>
                    <ArrowRight className="h-4 w-4 text-neutral-300 group-hover:text-neutral-600 shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 pb-4">
              {entries.map((entry) =>
                entry.loading ? (
                  <div key={entry.id} className="space-y-3">
                    <div className="flex justify-end">
                      <div className="max-w-2xl rounded-2xl bg-neutral-100 px-4 py-2.5 text-[15px] text-neutral-900 leading-relaxed">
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
      <div className="sticky bottom-0 z-10 bg-white/95 backdrop-blur px-4 sm:px-8 py-4 border-t border-neutral-100">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm p-3 focus-within:border-neutral-400 transition-colors">
            <textarea
              ref={textareaRef}
              rows={1}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholderText}
              aria-label="Question input"
              className="w-full resize-none bg-white text-[15px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none px-1.5 py-1 max-h-40"
            />

            <div className="mt-2 pt-2 border-t border-neutral-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-400">Sources:</span>
                <div
                  className="inline-flex items-center gap-0.5"
                  role="group"
                  aria-label="Number of sources to retrieve"
                >
                  {CONTEXT_OPTIONS.map((val) => {
                    const selected = topK === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setTopK(val)}
                        className={`px-2 py-0.5 rounded-md text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
                          selected
                            ? "bg-neutral-900 text-white font-medium"
                            : "text-neutral-500 hover:bg-neutral-100"
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => submitQuestion(question, topK)}
                disabled={isLoading || !question.trim()}
                aria-label="Send question"
                className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-neutral-900 text-white hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
