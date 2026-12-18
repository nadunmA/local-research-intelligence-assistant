import { useCallback, useEffect, useState } from "react";
import { fetchHealth, fetchPapers } from "./lib/api";
import Sidebar from "./components/Sidebar";
import StatusBanner from "./components/StatusBanner";
import AskView from "./components/AskView";
import PapersView from "./components/PapersView";
import EvaluationView from "./components/EvaluationView";

export default function App() {
  const [activeView, setActiveView] = useState("ask");
  const [entries, setEntries] = useState([]);
  const [prefillQuestion, setPrefillQuestion] = useState("");
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [health, setHealth] = useState({
    status: "checking",
    ollamaAvailable: false,
    model: "llama3.2:3b",
  });

  const [papers, setPapers] = useState([]);
  const [papersLoading, setPapersLoading] = useState(true);
  const [papersOffline, setPapersOffline] = useState(false);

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

  const refreshPapers = useCallback(async () => {
    setPapersLoading(true);
    try {
      const data = await fetchPapers();
      setPapers(Array.isArray(data) ? data : []);
      setPapersOffline(false);
    } catch {
      setPapers([]);
      setPapersOffline(true);
    } finally {
      setPapersLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    refreshPapers();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, [checkHealth, refreshPapers]);

  const handleAskAboutPaper = (promptText) => {
    setPrefillQuestion(promptText);
    setActiveView("ask");
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col md:flex-row">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        health={health}
        paperCount={papers.length}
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
            <AskView
              entries={entries}
              setEntries={setEntries}
              paperCount={papers.length}
              prefillQuestion={prefillQuestion}
              onConsumedPrefill={() => setPrefillQuestion("")}
            />
          )}
          {activeView === "papers" && (
            <PapersView
              papers={papers}
              loading={papersLoading}
              apiOffline={papersOffline}
              onRefresh={refreshPapers}
              onAskAboutPaper={handleAskAboutPaper}
            />
          )}
          {activeView === "evaluation" && <EvaluationView />}
        </main>
      </div>
    </div>
  );
}
