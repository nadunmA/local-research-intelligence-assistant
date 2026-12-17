import {
  BarChart3,
  BookOpenText,
  Library,
  MessageSquareText,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "ask", label: "Ask Papers", icon: MessageSquareText },
  { id: "papers", label: "Papers", icon: Library },
  { id: "evaluation", label: "Evaluation", icon: BarChart3 },
];

export default function Sidebar({ activeView, onSelectView, health }) {
  const getStatusDisplay = () => {
    if (health.status === "checking") {
      return {
        dot: "bg-slate-400 animate-pulse",
        pill: "bg-slate-50 text-slate-700 border-slate-200",
        label: "Checking services...",
      };
    }
    if (health.status === "backend_offline") {
      return {
        dot: "bg-rose-500",
        pill: "bg-rose-50 text-rose-700 border-rose-200",
        label: "Backend offline",
      };
    }
    if (!health.ollamaAvailable) {
      return {
        dot: "bg-amber-500",
        pill: "bg-amber-50 text-amber-700 border-amber-200",
        label: "Ollama offline",
      };
    }
    return {
      dot: "bg-emerald-500",
      pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
      label: "Ollama connected",
    };
  };

  const statusInfo = getStatusDisplay();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:shrink-0 border-r border-slate-200 bg-white">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-200">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <BookOpenText className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-slate-900">
              Research Intelligence
            </p>
            <p className="text-xs text-slate-500">Local Hybrid RAG</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? "text-indigo-600" : "text-slate-400"
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 bg-white space-y-2">
          <div
            className={`inline-flex w-full items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium ${statusInfo.pill}`}
          >
            <span className={`h-2 w-2 rounded-full shrink-0 ${statusInfo.dot}`} />
            <span className="truncate">{statusInfo.label}</span>
          </div>
          <div className="flex items-center justify-between px-1 text-xs text-slate-500">
            <span>Model</span>
            <span className="font-mono text-slate-700">
              {health.model || "llama3.2:3b"}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden border-b border-slate-200 bg-white px-4 py-3 sticky top-0 z-20">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <BookOpenText className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold text-slate-900">
              Research Intelligence
            </span>
          </div>
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${statusInfo.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
            <span>{statusInfo.label}</span>
          </div>
        </div>

        <nav className="flex items-center gap-1.5" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>
    </>
  );
}
