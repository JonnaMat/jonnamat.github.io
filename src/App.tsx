import { useEffect } from "react";
import { ResearchPage } from "./components/ResearchPage";
import { useResearchStore } from "./store/researchStore";

function NotFound() {
  return (
    <main className="canvas-grid flex min-h-screen flex-col items-center justify-center gap-4 bg-dracula-bg px-6 text-center text-dracula-foreground">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-dracula-cyan">
        404
      </p>
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <a
        href="/"
        className="text-sm text-dracula-comment transition-colors hover:text-dracula-cyan"
      >
        Back to the research portfolio
      </a>
    </main>
  );
}

function App() {
  const route = useResearchStore((state) => state.route);
  const syncFromLocation = useResearchStore((state) => state.syncFromLocation);

  useEffect(() => {
    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, [syncFromLocation]);

  if (route.type === "not-found") return <NotFound />;

  return <ResearchPage />;
}

export default App;
