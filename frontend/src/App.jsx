import { useCallback, useEffect, useState } from "react";
import { fetchHealth } from "./lib/api";
import Sidebar from "./components/Sidebar";
import StatusBanner from "./components/StatusBanner";
import AskView from "./components/AskView";
import PapersView from "./components/PapersView";
import EvaluationView from "./components/EvaluationView";

export default function App() {
  const [activeView, setActiveView] = useState("ask");
  const [entries, setEntries] = useState([]);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [health, setHealth] = useState({
    status: "checking",
    ollamaAvailable: false,
    model: "llama3.2:3b",
  });

  const checkHealth = useCallback(async () => {
    try {
      const data = await fetchHealth();
      setHealth({
        status: "ok",
        ollamaAvailable: Boolean(data.ollama_available),
        model: data.model || "llama3.2:3b",
      });
    } catch {
      setHealth((prev) => ({
        ...prev,
        status: "backend_offline",
        ollamaAvailable: false,
      }));
    }
  }, []);

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, [checkHealth]);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col md:flex-row">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        health={health}
      />

      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {!bannerDismissed && (
          <StatusBanner
            health={health}
            onDismiss={() => setBannerDismissed(true)}
          />
        )}

        <main className="flex-1 bg-white">
          {activeView === "ask" && (
            <AskView entries={entries} setEntries={setEntries} />
          )}
          {activeView === "papers" && <PapersView />}
          {activeView === "evaluation" && <EvaluationView />}
        </main>
      </div>
    </div>
  );
}
