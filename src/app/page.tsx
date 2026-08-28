import Extractor from "@/components/Extractor";

export default function Home() {
  return (
    <main className="shell">
      <div className="eyebrow">Digital FTE Demo</div>
      <h1 className="title">Meeting Action Extractor</h1>
      <p className="subtitle">
        Paste raw meeting notes below. This Worker reads them against a
        governed SKILL.md — a written domain judgment for what counts as a
        real action item — and returns owners, tasks, and deadlines without
        inventing anything that wasn&apos;t actually said.
      </p>
      <Extractor />
    </main>
  );
}
