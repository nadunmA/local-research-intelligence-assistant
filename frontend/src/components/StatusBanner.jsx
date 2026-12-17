import { AlertTriangle, X } from "lucide-react";

export default function StatusBanner({ health, onDismiss }) {
  if (health.status === "checking" || (health.status === "ok" && health.ollamaAvailable)) {
    return null;
  }

  const isBackendDown = health.status === "backend_offline";

  const bannerClasses = isBackendDown
    ? "bg-rose-50 border-rose-200 text-rose-900"
    : "bg-amber-50 border-amber-200 text-amber-900";

  const iconClasses = isBackendDown ? "text-rose-600" : "text-amber-600";

  return (
    <div
      role="alert"
      className={`border-b px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm ${bannerClasses}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <AlertTriangle className={`h-4 w-4 shrink-0 ${iconClasses}`} />
        <p className="truncate sm:whitespace-normal">
          {isBackendDown ? (
            <>
              <span className="font-semibold">FastAPI backend is offline.</span>{" "}
              Start it from the project root:{" "}
              <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded border border-rose-200 text-xs">
                uvicorn src.api.main:app --reload --port 8000
              </code>
            </>
          ) : (
            <>
              <span className="font-semibold">Ollama is offline.</span> Start
              local inference with:{" "}
              <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded border border-amber-200 text-xs">
                ollama serve
              </code>
            </>
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss status notice"
        className="p-1 rounded-lg hover:bg-black/5 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
