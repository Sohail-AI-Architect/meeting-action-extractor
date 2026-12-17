"use client";

import { useMemo, useState } from "react";
import type { ExtractionResult } from "@/lib/extract";

const SAMPLE_NOTES = `Attendees: Ayesha, Faisal, Zara, Bilal

Ayesha: The client wants the invoice dashboard shipped before the 15th.
Faisal, can you own the backend API changes?
Faisal: Yeah I can do that, I'll have it ready by the 10th so there's buffer.
Zara: I'll handle the frontend polish, no hard deadline yet on my side.
Bilal: We decided to drop the CSV export feature for v1 — pushing it to v2.
Ayesha: Someone still needs to update the client on the CSV export delay.
Zara: Also we should probably think about improving onboarding at some point.
Bilal: Not sure who owns the client comms for this project actually.`;

/** Formats extraction result as Markdown for sharing/export. */
function toMarkdown(result: ExtractionResult): string {
  const lines: string[] = ["# Meeting Action Extraction", "", "## Action Items"];
  if (!result.actionItems.length) lines.push("- No clear action items found.");
  for (const item of result.actionItems) {
    lines.push(`- **${item.owner}** — ${item.task}${item.deadline ? ` (Deadline: ${item.deadline})` : " (No deadline stated)"}`);
  }
  lines.push("", "## Decisions Made");
  if (!result.decisions.length) lines.push("- No explicit decisions found.");
  for (const d of result.decisions) lines.push(`- ${d.decision}`);
  lines.push("", "## Open Questions");
  if (!result.openQuestions.length) lines.push("- No open questions flagged.");
  for (const q of result.openQuestions) lines.push(`- ${q.question}`);
  return lines.join("\n");
}

/** Main extraction workspace: input, actions, and structured results. */
export default function Extractor() {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const stats = useMemo(() => {
    if (!result) return null;
    return {
      actions: result.actionItems.length,
      decisions: result.decisions.length,
      questions: result.openQuestions.length,
    };
  }, [result]);

  /** Calls the server-side extractor API with the current notes. */
  async function handleExtract() {
    setError(null);
    setResult(null);
    setCopied(null);

    const trimmed = notes.trim();
    if (!trimmed) {
      setError("Paste some meeting notes first.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: trimmed }),
      });
      const data = (await res.json()) as ExtractionResult & { error?: string };
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      setResult(data);
    } catch {
      setError("Could not reach the extractor. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  /** Copies text to clipboard with a small UI confirmation. */
  async function copyText(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied((c) => (c === label ? null : c)), 1600);
    } catch {
      setError("Clipboard copy failed. Please copy manually.");
    }
  }

  /** Downloads extraction as a JSON file. */
  function exportJson() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "meeting-action-extraction.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="reveal reveal-delay-2">
      <div className="sample-row">
        <button type="button" className="chip" onClick={() => { setNotes(SAMPLE_NOTES); setError(null); setCopied(null); }}>
          Load sample notes
        </button>
        {notes && (
          <button type="button" className="chip" onClick={() => { setNotes(""); setResult(null); setError(null); setCopied(null); }}>
            Clear
          </button>
        )}
      </div>

      <div className="panel">
        <div className="label-row">
          <span className="label">Raw meeting notes</span>
          <span className="label">{notes.length} chars</span>
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Paste raw meeting notes or a transcript here..."
          aria-label="Meeting notes input"
        />
        <div className="actions-row">
          <button className="btn" onClick={handleExtract} disabled={loading}>
            {loading ? "Extracting..." : "Extract Action Items"}
          </button>
          <button className="btn btn-secondary" type="button" onClick={() => setNotes(SAMPLE_NOTES)} disabled={loading}>
            Use sample
          </button>
        </div>
      </div>

      {error && <div className="error-box" role="alert">{error}</div>}

      {loading && !result && (
        <div className="results" aria-live="polite" aria-label="Loading extraction">
          <section className="result-section">
            <h2 className="section-heading">Extracting</h2>
            <div className="skeleton-row">
              <div className="skeleton w90" />
              <div className="skeleton w70" />
              <div className="skeleton w40" />
            </div>
          </section>
        </div>
      )}

      {result && (
        <div className="results reveal reveal-delay-3" aria-live="polite">
          <div className="results-header">
            <div className="results-meta">
              <span className="stat">{stats?.actions ?? 0} action items</span>
              <span className="stat">{stats?.decisions ?? 0} decisions</span>
              <span className="stat">{stats?.questions ?? 0} open questions</span>
            </div>
            <div className="sample-row" style={{ marginBottom: 0 }}>
              <button type="button" className="chip" onClick={() => copyText("json", JSON.stringify(result, null, 2))}>
                {copied === "json" ? "Copied JSON" : "Copy JSON"}
              </button>
              <button type="button" className="chip" onClick={() => copyText("md", toMarkdown(result))}>
                {copied === "md" ? "Copied Markdown" : "Copy Markdown"}
              </button>
              <button type="button" className="chip" onClick={exportJson}>Export JSON</button>
            </div>
          </div>

          <section className="result-section">
            <h2 className="section-heading">Action Items</h2>
            {result.actionItems.length === 0 ? (
              <p className="empty">No clear action items found.</p>
            ) : (
              result.actionItems.map((item, i) => (
                <div className="item-card" key={`${item.owner}-${i}`}>
                  <span className="owner">{item.owner}</span> — {item.task}
                  <div className="deadline">{item.deadline ? `Deadline: ${item.deadline}` : "No deadline stated"}</div>
                </div>
              ))
            )}
          </section>

          <section className="result-section">
            <h2 className="section-heading">Decisions Made</h2>
            {result.decisions.length === 0 ? (
              <p className="empty">No explicit decisions found.</p>
            ) : (
              result.decisions.map((d, i) => (
                <div className="item-card" key={`decision-${i}`}>{d.decision}</div>
              ))
            )}
          </section>

          <section className="result-section">
            <h2 className="section-heading">Open Questions</h2>
            {result.openQuestions.length === 0 ? (
              <p className="empty">No open questions flagged.</p>
            ) : (
              result.openQuestions.map((q, i) => (
                <div className="item-card" key={`question-${i}`}>{q.question}</div>
              ))
            )}
          </section>
        </div>
      )}

      <div className="footer-note">
        This tool prepares and recommends — it does not send anything on its own. A human should always review the extracted items before acting on them.
      </div>
    </div>
  );
}
