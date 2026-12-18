import { AlertTriangle, CheckCircle2, Cpu } from "lucide-react";
import {
  CONFUSION_MATRIX_V3,
  CORPUS_STATS,
  ERROR_ANALYSIS,
  EVALUATION_ITERATIONS,
  PER_PAPER_RESULTS_V3,
  PIPELINE_STACK,
} from "../data/evaluation";
import MetricCard from "./MetricCard";

export default function EvaluationView() {
  const current = EVALUATION_ITERATIONS[EVALUATION_ITERATIONS.length - 1];

  return (
    <div className="min-h-screen bg-white px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
            Evaluation &amp; Benchmark Results
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Measured context sufficiency performance across {CORPUS_STATS.questionsTotal} source-verified questions ({CORPUS_STATS.answerableQuestions} answerable, {CORPUS_STATS.unanswerableQuestions} unanswerable).
          </p>
        </div>

        {/* v3 Headline Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <MetricCard
            label="Accuracy"
            value={`${current.accuracy.toFixed(2)}%`}
            subtitle="33 / 35 correct"
            accent
          />
          <MetricCard
            label="Precision"
            value={`${current.precision.toFixed(2)}%`}
            subtitle="0 false positives"
          />
          <MetricCard
            label="Recall"
            value={`${current.recall.toFixed(2)}%`}
            subtitle="28 / 30 answerable"
          />
          <MetricCard
            label="F1-Score"
            value={`${current.f1.toFixed(2)}%`}
            subtitle="+46.55 pts vs v1"
            accent
          />
          <MetricCard
            label="Specificity"
            value={`${current.specificity.toFixed(2)}%`}
            subtitle="5 / 5 unanswerable rejected"
          />
        </div>

        {/* Iteration Table & F1 Bars */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm overflow-x-auto">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">
              Iteration Progression (v1 → v3)
            </h2>
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-medium">
                  <th className="py-2.5 pr-3">Version</th>
                  <th className="py-2.5 px-2 text-right">Acc</th>
                  <th className="py-2.5 px-2 text-right">Prec</th>
                  <th className="py-2.5 px-2 text-right">Rec</th>
                  <th className="py-2.5 px-2 text-right">F1</th>
                  <th className="py-2.5 px-2 text-right">Spec</th>
                  <th className="py-2.5 pl-2 text-right">FN / FP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {EVALUATION_ITERATIONS.map((row) => (
                  <tr
                    key={row.version}
                    className={row.current ? "bg-indigo-50/60 font-medium" : ""}
                  >
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-900">{row.version}</span>
                        {row.current && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-semibold">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-normal mt-0.5">
                        {row.notes}
                      </p>
                    </td>
                    <td className="py-3 px-2 text-right text-slate-900">
                      {row.accuracy.toFixed(2)}%
                    </td>
                    <td className="py-3 px-2 text-right text-slate-700">
                      {row.precision.toFixed(0)}%
                    </td>
                    <td className="py-3 px-2 text-right text-slate-700">
                      {row.recall.toFixed(2)}%
                    </td>
                    <td className="py-3 px-2 text-right text-indigo-700 font-semibold">
                      {row.f1.toFixed(2)}%
                    </td>
                    <td className="py-3 px-2 text-right text-slate-700">
                      {row.specificity.toFixed(0)}%
                    </td>
                    <td className="py-3 pl-2 text-right font-mono text-xs text-slate-600">
                      {row.fn} / {row.fp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 mb-4">
                F1-Score Progression
              </h2>
              <div className="space-y-4">
                {EVALUATION_ITERATIONS.map((row) => (
                  <div key={row.version}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-700">
                        {row.version}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {row.f1.toFixed(2)}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          row.current ? "bg-indigo-600" : "bg-slate-400"
                        }`}
                        style={{ width: `${row.f1}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                v3 Confusion Matrix
              </h3>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
                  <p className="text-lg font-semibold text-emerald-700">
                    {CONFUSION_MATRIX_V3.tp}
                  </p>
                  <p className="text-[11px] text-emerald-700 font-medium">
                    True Positive
                  </p>
                </div>
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5">
                  <p className="text-lg font-semibold text-rose-700">
                    {CONFUSION_MATRIX_V3.fp}
                  </p>
                  <p className="text-[11px] text-rose-700 font-medium">
                    False Positive
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5">
                  <p className="text-lg font-semibold text-amber-800">
                    {CONFUSION_MATRIX_V3.fn}
                  </p>
                  <p className="text-[11px] text-amber-800 font-medium">
                    False Negative
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
                  <p className="text-lg font-semibold text-emerald-700">
                    {CONFUSION_MATRIX_V3.tn}
                  </p>
                  <p className="text-[11px] text-emerald-700 font-medium">
                    True Negative
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Per-Paper Breakdown & Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">
              Per-Paper Breakdown (v3)
            </h2>
            <div className="space-y-3.5">
              {PER_PAPER_RESULTS_V3.map((item) => {
                const pct = Math.round((item.correct / item.total) * 100);
                return (
                  <div key={item.id}>
                    <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span className="font-medium text-slate-800 truncate">
                          {item.label}
                        </span>
                        <span className="text-slate-400 hidden sm:inline">
                          ({item.note})
                        </span>
                      </div>
                      <span className="font-semibold text-slate-900 shrink-0">
                        {item.correct}/{item.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          pct === 100 ? "bg-emerald-500" : "bg-indigo-600"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Cpu className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">
                Pipeline &amp; Stack
              </h2>
            </div>
            <dl className="space-y-3 text-xs">
              {PIPELINE_STACK.map((item) => (
                <div
                  key={item.label}
                  className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0"
                >
                  <dt className="text-slate-500">{item.label}</dt>
                  <dd className="text-right font-medium text-slate-900">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Error Analysis */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Error Analysis (2 Remaining False Negatives)
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ERROR_ANALYSIS.map((err) => (
              <div
                key={err.questionId}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                    {err.questionId} · {err.paperId}
                  </span>
                  <span className="text-xs font-medium text-amber-700">
                    {err.type}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  {err.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
