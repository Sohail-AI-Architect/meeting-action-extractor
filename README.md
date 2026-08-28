# Meeting Action Extractor — Digital FTE Demo

A small, complete demonstration of the Digital FTE pattern: a governed
**SKILL.md** (domain judgment), a **Worker** (this app) that acts on it, and
an **eval set** that proves it works — the same trio structure used to build
production AI Workers.

The Worker takes raw, messy meeting notes and returns:

- **Action Items** — owner, task, and deadline (never invented)
- **Decisions Made** — kept separate from action items
- **Open Questions** — ambiguity the notes didn't resolve, flagged instead of
  silently guessed away

## Why this exists

Most AI demos skip the part that makes a Worker trustworthy: a written,
checkable judgment about what "correct" looks like, and a way to prove the
Worker meets it. This project keeps all three pieces visible:

- [`SKILL.md`](./SKILL.md) — the actual domain judgment, in plain English,
  that governs how the Worker behaves. Read this first.
- [`src/lib/extract.ts`](./src/lib/extract.ts) — loads the skill and calls
  the model with it as the system prompt.
- [`evals/`](./evals) — five realistic meeting transcripts with expected
  outcomes, and a runner that checks the Worker against them.

## Contract of Success

- **Baseline:** Manually reviewing a 30-minute meeting and writing up clean
  action items takes about 15–20 minutes for one person.
- **Target:** This Worker drafts a structured first pass in under 30
  seconds. A human still reviews and approves before anything is sent or
  acted on — this is a **preparation and recommendation** tool, not an
  autonomous one.
- **Acceptance criteria:** Correctly identifies at least 80% of the action
  items in the eval set, with zero invented owners and zero invented
  deadlines.

## Running locally

```bash
npm install
cp .env.example .env.local   # add your GROQ_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Running the evals

```bash
GROQ_API_KEY=your-key npm run evals
```

This runs all five transcripts in `evals/transcripts.json` through the
extractor and checks the output against each case's expected owners,
decision count, and deadline behavior. It is a regression check, not a
full grading rubric — it exists to catch the SKILL.md drifting from its own
rules over time.

## Deployment

Zero-config on Vercel:

1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Add the `GROQ_API_KEY` environment variable in Vercel's project settings.
4. Deploy.

The API key is only ever read server-side, in `src/app/api/extract/route.ts`
— it is never sent to the browser.

## Tech stack

Next.js (App Router) · TypeScript · Groq API (`openai/gpt-oss-120b`)

## License

Feel free to use this as a reference for your own Digital FTE builds.
