import {
  BarChart3,
  BookOpen,
  Library,
  MessageSquare,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "ask", label: "Ask", icon: MessageSquare },
  { id: "papers", label: "Papers", icon: Library },
  { id: "evaluation", label: "Evaluation", icon: BarChart3 },
];

export default function Sidebar({
  activeView,
  onSelectView,
  health,
  paperCount = 0,
}) {
  const getStatusDisplay = () => {
    if (health.status === "checking") {
      return {
        dot: "bg-neutral-400 animate-pulse",
        text: "Connecting…",
      };
    }
    if (health.status === "backend_offline") {
      return {
        dot: "bg-rose-500",
        text: "Backend offline",
      };
    }
    if (!health.ollamaAvailable) {
      return {
        dot: "bg-amber-500",
        text: "Ollama offline",
      };
    }
    return {
      dot: "bg-emerald-500",
      text: health.model || "llama3.2:3b",
    };
  };

  const statusInfo = getStatusDisplay();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-56 md:flex-col md:shrink-0 border-r border-neutral-200 bg-white">
        <div className="flex items-center gap-2.5 px-4 py-4 border-b border-neutral-200">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 text-white">
            <BookOpen className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-neutral-900">
            Research Assistant
          </span>
        </div>

        <nav className="flex-1 px-2.5 py-3 space-y-0.5" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
                  isActive
                    ? "bg-neutral-100 text-neutral-900 font-medium"
                    : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? "text-neutral-900" : "text-neutral-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === "papers" && paperCount > 0 && (
                  <span className="text-xs text-neutral-400 font-normal tabular-nums">
                    {paperCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-3.5 border-t border-neutral-200 bg-white">
          <div className="flex items-center gap-2 text-xs text-neutral-600">
            <span className={`h-2 w-2 rounded-full shrink-0 ${statusInfo.dot}`} />
            <span className="truncate font-mono text-[11px]">
              {statusInfo.text}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden border-b border-neutral-200 bg-white px-4 py-3 sticky top-0 z-20">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 text-white">
              <BookOpen className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm font-semibold text-neutral-900">
              Research Assistant
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-neutral-600">
            <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
            <span className="font-mono text-[11px]">{statusInfo.text}</span>
          </div>
        </div>

        <nav className="flex items-center gap-1" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
                  isActive
                    ? "bg-neutral-100 text-neutral-900 font-medium"
                    : "text-neutral-600 hover:bg-neutral-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.id === "papers" && paperCount > 0 && (
                  <span className="text-[11px] text-neutral-400">
                    {paperCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>
    </>
  );
}
