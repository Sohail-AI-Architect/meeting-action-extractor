import Extractor from "@/components/Extractor";
import { ThemeToggle } from "@/components/ThemeToggle";

/** Home page: product header + extractor workspace. */
export default function Home() {
  return (
    <main className="shell">
      <div className="topbar reveal">
        <div className="brand-row">
          <span className="badge badge-accent">Digital FTE Demo</span>
          <span className="badge">SKILL.md + Worker + Evals</span>
        </div>
        <ThemeToggle />
      </div>

      <div className="reveal reveal-delay-1">
        <div className="eyebrow">AI Workflow Worker</div>
        <h1 className="title">Meeting Action Extractor</h1>
        <p className="subtitle">
          Paste raw meeting notes below. This worker reads them against a governed{" "}
          <code>SKILL.md</code> — a written domain judgment for what counts as a real
          action item — and returns owners, tasks, and deadlines without inventing
          anything that was not actually said.
        </p>
      </div>

      <Extractor />
    </main>
  );
}
