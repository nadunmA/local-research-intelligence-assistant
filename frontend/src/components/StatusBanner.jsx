import { X } from "lucide-react";

export default function StatusBanner({ health, onDismiss }) {
  if (
    health.status === "checking" ||
    (health.status === "ok" && health.ollamaAvailable)
  ) {
    return null;
  }

  const isBackendDown = health.status === "backend_offline";

  return (
    <div
      role="alert"
      className="border-b border-neutral-200 bg-neutral-50 px-4 sm:px-6 py-2 flex items-center justify-between gap-3 text-xs text-neutral-700"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span
          className={`h-2 w-2 rounded-full shrink-0 ${
            isBackendDown ? "bg-rose-500" : "bg-amber-500"
          }`}
        />
        <p className="truncate sm:whitespace-normal">
          {isBackendDown ? (
            <>
              Backend offline. Run{" "}
              <code className="font-mono text-[11px] bg-white px-1.5 py-0.5 rounded border border-neutral-200 text-neutral-800">
                uvicorn src.api.main:app --reload --port 8000
              </code>
            </>
          ) : (
            <>
              Ollama offline. Run{" "}
              <code className="font-mono text-[11px] bg-white px-1.5 py-0.5 rounded border border-neutral-200 text-neutral-800">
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
        className="p-1 rounded-md text-neutral-400 hover:text-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
