# Meeting Action Extractor — Digital FTE Demo

[![CI](https://github.com/Sohail-AI-Architect/meeting-action-extractor/actions/workflows/ci.yml/badge.svg)](https://github.com/Sohail-AI-Architect/meeting-action-extractor/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://meeting-action-extractor-omega.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](./LICENSE)

A production-style **AI Digital FTE** demo that turns messy meeting notes into structured **Action Items**, **Decisions**, and **Open Questions** — governed by a written `SKILL.md`, executed by a Next.js worker, and validated with evals.

**Live demo:** https://meeting-action-extractor-omega.vercel.app

## Try the demo

Try a short fictional meeting with one named owner and a deadline. Check whether the output preserves the deadline and distinguishes a proposal from a decision.

[Open the demo](https://meeting-action-extractor-omega.vercel.app) · [Inspect CI runs](https://github.com/Sohail-AI-Architect/meeting-action-extractor/actions)

## What It Solves

**Business problem:** Teams lose time after every meeting manually rewriting notes into owners, tasks, and deadlines — and often miss ambiguity.

**Solution:** This app drafts a structured first pass in seconds. It separates action items from decisions, never invents owners/deadlines, flags unclear ownership, and keeps a human in the loop before anything is acted on.

## Screenshots (SmartBook flagship UI refresh)

| Home (Dark) | Home (Light) |
|---|---|
| ![Home dark](docs/screenshots/home-dark.png) | ![Home light](docs/screenshots/home-light.png) |

| Extracted Output | Mobile (Dark) |
|---|---|
| ![Extracted output](docs/screenshots/extracted.png) | ![Mobile dark](docs/screenshots/mobile-dark.png) |


## Key Features

- **Governed AI extraction:** `SKILL.md` defines domain judgment (owner/task/deadline rules, no guessing).
- **Structured output:** Action Items, Decisions Made, and Open Questions rendered as separate sections.
- **Dark/Light theme:** toggle with system-preference default + `localStorage` persistence.
- **Smooth UX:** fade/slide reveals, hover/press micro-interactions, loading skeleton, and `prefers-reduced-motion` support.
- **Practical export tools:** Copy JSON, Copy Markdown, Export JSON.
- **Safety/validation:** server-side API key only, rate limiting, input length guard, safe error responses.

## Architecture

```mermaid
flowchart LR
  U[User pastes meeting notes] --> UI[Next.js UI / Extractor]
  UI -->|POST /api/extract| API[API Route\nvalidate + rate limit]
  API --> SKILL[SKILL.md\nDomain judgment]
  API --> LLM[Groq LLM]
  SKILL --> LLM
  LLM --> JSON[Structured JSON]
  JSON --> UI
  EVALS[Evals / transcripts] -. regression check .-> API
```

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript
- **AI:** Groq API (`openai/gpt-oss-120b`)
- **Quality pattern:** `SKILL.md` + Worker + evals
- **CI:** GitHub Actions (lint, typecheck, build)

<details>
<summary>Blank configuration checklist</summary>

Copy only the settings you need into local environment files. Keep credentials outside Git.

| Template | Variable | Local value |
| --- | --- | --- |
| [.env.example](.env.example) | `GROQ_API_KEY` | |

</details>

## Quick Start

```bash
npm install
cp .env.example .env.local   # add GROQ_API_KEY
npm run dev
```

Open http://localhost:3000.

## Environment Variables

```env
GROQ_API_KEY=
```

`GROQ_API_KEY` is read **server-side only** and never exposed to the browser.

## Evals (Manual / Regression)

```bash
GROQ_API_KEY=your-key npm run evals
```

Runs transcript checks against the extractor (not run in CI because it requires a live model key).

## Verified Checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Security Notes

- API key stays on the server (`process.env.GROQ_API_KEY`).
- Basic in-memory rate limiting and max input length protect the endpoint.
- Errors returned to clients are sanitized; detailed errors are logged server-side.

## License

MIT — see [LICENSE](./LICENSE).
