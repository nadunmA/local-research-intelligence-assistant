import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

const STEPS = [
  "Retrieving relevant chunks",
  "Verifying evidence sufficiency",
  "Generating cited answer",
];

export default function LoadingSteps() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer1 = setTimeout(() => setActiveStep(1), 2500);
    const timer2 = setTimeout(() => setActiveStep(2), 5000);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm animate-fade-in">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
        Processing local RAG pipeline
      </p>
      <div className="space-y-2.5">
        {STEPS.map((label, idx) => {
          const isDone = idx < activeStep;
          const isCurrent = idx === activeStep;

          return (
            <div key={label} className="flex items-center gap-2.5 text-sm">
              {isDone ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : isCurrent ? (
                <Loader2 className="h-4 w-4 text-indigo-600 animate-spin shrink-0" />
              ) : (
                <span className="h-4 w-4 rounded-full border border-slate-300 shrink-0 inline-block" />
              )}
              <span
                className={
                  isDone
                    ? "text-slate-500"
                    : isCurrent
                      ? "text-slate-900 font-medium"
                      : "text-slate-400"
                }
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
