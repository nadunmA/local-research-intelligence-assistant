import {
  CONFUSION_MATRIX_V5,
  ERROR_ANALYSIS,
  EVALUATION_ITERATIONS,
  EVALUATION_META,
  PER_PAPER_RESULTS_V5,
} from "../data/evaluation";
import MetricCard from "./MetricCard";

export default function EvaluationView() {
  const current = EVALUATION_ITERATIONS.find((item) => item.current) || EVALUATION_ITERATIONS[EVALUATION_ITERATIONS.length - 1];

  return (
    <div className="min-h-screen bg-white px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900">
            Evaluation
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            {EVALUATION_META.questionsTotal}-question ground-truth benchmark ({EVALUATION_META.answerableQuestions} answerable, {EVALUATION_META.unanswerableQuestions} unanswerable) · {EVALUATION_META.currentPapers}-paper corpus ({EVALUATION_META.currentChunks} chunks).
          </p>
        </div>

        {/* v5 Headline Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <MetricCard
            label="Sufficiency Accuracy"
            value={`${current.accuracy.toFixed(2)}%`}
            subtitle="32 / 35 correct"
          />
          <MetricCard
            label="Precision"
            value={`${current.precision.toFixed(0)}%`}
            subtitle="0 false positives"
          />
          <MetricCard
            label="Recall"
            value={`${current.recall.toFixed(2)}%`}
            subtitle="27 / 30 answerable"
          />
          <MetricCard
            label="F1-Score"
            value={`${current.f1.toFixed(2)}%`}
            subtitle={`Current (${current.version})`}
          />
          <MetricCard
            label="Specificity"
            value={`${current.specificity.toFixed(0)}%`}
            subtitle="5 / 5 unanswerable rejected"
          />
        </div>

        {/* Iteration Table */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 overflow-x-auto">
          <h2 className="text-sm font-medium text-neutral-900 mb-3">
            Context Sufficiency Evaluation & Configuration History
          </h2>
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-500 font-medium">
                <th className="py-2.5 pr-4">Run</th>
                <th className="py-2.5 px-2">Corpus</th>
                <th className="py-2.5 px-2 text-right">Sufficiency Accuracy</th>
                <th className="py-2.5 px-2 text-right">Recall</th>
                <th className="py-2.5 px-2 text-right">F1</th>
                <th className="py-2.5 px-2 text-right">Specificity</th>
                <th className="py-2.5 pl-2 text-right">FN / FP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {EVALUATION_ITERATIONS.map((row) => (
                <tr
                  key={row.version}
                  className={row.current ? "bg-neutral-50 font-medium" : ""}
                >
                  <td className="py-3 pr-4">
                    <span className="text-neutral-900">{row.version}</span>
                    <p className="text-xs text-neutral-500 font-normal mt-0.5">
                      {row.notes}
                    </p>
                  </td>
                  <td className="py-3 px-2 text-xs text-neutral-600 whitespace-nowrap">
                    {row.corpus}
                  </td>
                  <td className="py-3 px-2 text-right text-neutral-900 tabular-nums">
                    {row.accuracy.toFixed(2)}%
                  </td>
                  <td className="py-3 px-2 text-right text-neutral-700 tabular-nums">
                    {row.recall.toFixed(2)}%
                  </td>
                  <td className="py-3 px-2 text-right text-neutral-900 tabular-nums">
                    {row.f1.toFixed(2)}%
                  </td>
                  <td className="py-3 px-2 text-right text-neutral-700 tabular-nums">
                    {row.specificity.toFixed(0)}%
                  </td>
                  <td className="py-3 pl-2 text-right font-mono text-xs text-neutral-600">
                    {row.fn} / {row.fp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-neutral-500 mt-3">
            Note: These metrics evaluate binary context-sufficiency classification, not end-to-end answer correctness. Iterations v5–v7 used the 869-chunk index; v8 uses the updated 938-chunk table-aware index.
          </p>
        </div>

        {/* Per-Paper Breakdown & Confusion Matrix / Error Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-neutral-200 rounded-xl p-5">
            <h2 className="text-sm font-medium text-neutral-900 mb-4">
              {`Breakdown by Subset (${current.version})`}
            </h2>
            <div className="space-y-3.5">
              {PER_PAPER_RESULTS_V5.map((item) => {
                const pct = Math.round((item.correct / item.total) * 100);
                return (
                  <div key={item.id}>
                    <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                      <span className="text-neutral-700 truncate">
                        {item.label}
                      </span>
                      <span className="font-medium text-neutral-900 shrink-0 tabular-nums">
                        {item.correct}/{item.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-neutral-800"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-neutral-200 rounded-xl p-5">
              <h2 className="text-sm font-medium text-neutral-900 mb-3">
                {`Confusion Matrix (${current.version})`}
              </h2>
              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="rounded-lg border border-neutral-200 p-3">
                  <p className="text-xl font-semibold text-neutral-900 tabular-nums">
                    {CONFUSION_MATRIX_V5.tp}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    True Positive
                  </p>
                </div>
                <div className="rounded-lg border border-neutral-200 p-3">
                  <p className="text-xl font-semibold text-neutral-900 tabular-nums">
                    {CONFUSION_MATRIX_V5.fp}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    False Positive
                  </p>
                </div>
                <div className="rounded-lg border border-neutral-200 p-3">
                  <p className="text-xl font-semibold text-neutral-900 tabular-nums">
                    {CONFUSION_MATRIX_V5.fn}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    False Negative
                  </p>
                </div>
                <div className="rounded-lg border border-neutral-200 p-3">
                  <p className="text-xl font-semibold text-neutral-900 tabular-nums">
                    {CONFUSION_MATRIX_V5.tn}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    True Negative
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl p-5">
              <h2 className="text-sm font-medium text-neutral-900 mb-3">
                Remaining False Negatives
              </h2>
              <div className="space-y-3">
                {ERROR_ANALYSIS.map((err) => (
                  <div
                    key={err.questionId}
                    className="text-xs border-b border-neutral-100 pb-3 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono font-medium text-neutral-900">
                        {err.questionId}
                      </span>
                      <span className="text-neutral-500">{err.type}</span>
                    </div>
                    <p className="text-neutral-600 leading-relaxed">
                      {err.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
