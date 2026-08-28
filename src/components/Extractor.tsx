"use client";

import { useState } from "react";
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

export default function Extractor() {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractionResult | null>(null);

  async function handleExtract() {
    setError(null);
    setResult(null);

    if (!notes.trim()) {
      setError("Paste some meeting notes first.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      setResult(data as ExtractionResult);
    } catch {
      setError("Could not reach the extractor. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="sample-row">
        <button
          type="button"
          className="chip"
          onClick={() => setNotes(SAMPLE_NOTES)}
        >
          Load sample notes
        </button>
        {notes && (
          <button
            type="button"
            className="chip"
            onClick={() => {
              setNotes("");
              setResult(null);
              setError(null);
            }}
          >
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
        />
        <button
          className="btn"
          onClick={handleExtract}
          disabled={loading}
        >
          {loading ? "Extracting..." : "Extract Action Items"}
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}

      {result && (
        <div className="results">
          <section>
            <h2 className="section-heading">Action Items</h2>
            {result.actionItems.length === 0 ? (
              <p className="empty">No clear action items found.</p>
            ) : (
              result.actionItems.map((item, i) => (
                <div className="item-card" key={i}>
                  <span className="owner">{item.owner}</span> — {item.task}
                  <div className="deadline">
                    {item.deadline
                      ? `Deadline: ${item.deadline}`
                      : "No deadline stated"}
                  </div>
                </div>
              ))
            )}
          </section>

          <section>
            <h2 className="section-heading">Decisions Made</h2>
            {result.decisions.length === 0 ? (
              <p className="empty">No explicit decisions found.</p>
            ) : (
              result.decisions.map((d, i) => (
                <div className="item-card" key={i}>
                  {d.decision}
                </div>
              ))
            )}
          </section>

          <section>
            <h2 className="section-heading">Open Questions</h2>
            {result.openQuestions.length === 0 ? (
              <p className="empty">No open questions flagged.</p>
            ) : (
              result.openQuestions.map((q, i) => (
                <div className="item-card" key={i}>
                  {q.question}
                </div>
              ))
            )}
          </section>
        </div>
      )}

      <div className="footer-note">
        This tool prepares and recommends — it does not send anything on its
        own. A human should always review the extracted items before acting
        on them.
      </div>
    </div>
  );
}
