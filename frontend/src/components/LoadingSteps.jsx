import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const STEPS = [
  "Searching papers…",
  "Checking evidence…",
  "Writing answer…",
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
    <div className="flex items-center gap-2.5 py-2 text-sm text-neutral-500 animate-fade-in">
      <Loader2 className="h-4 w-4 text-neutral-400 animate-spin shrink-0" />
      <span>{STEPS[activeStep]}</span>
    </div>
  );
}
