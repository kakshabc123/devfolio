# Contributing to DevFolio

Thanks for your interest in improving DevFolio! This is a young, open-source
project and contributions of all sizes are welcome.

## Getting set up

1. Fork and clone the repo.
2. `npm install`
3. Copy `.env.example` to `.env.local` and adjust if needed.
4. Install and run [Ollama](https://ollama.com) locally, then pull the model:
   `ollama pull qwen2.5:7b`
5. `npm run dev` and open http://localhost:3000

## Project structure

See the "Architecture" section of the README for a full breakdown of
`app/`, `components/`, and `lib/`.

The most important rule in the codebase: **deterministic extraction and AI
generation are kept strictly separate.**

- `lib/github/` and `lib/skills/` do evidence-based technology detection.
  They never call the AI.
- `lib/ollama/` only rewrites text that is already backed by structured,
  verified data. It must never be asked to invent facts.

If you're adding a new detectable technology, add it to
`lib/skills/catalog.ts` with real evidence signals (a GitHub language,
a dependency name, a topic, or a marker file) — not just a name.

## Making changes

- Keep components small and focused; business logic belongs in `lib/`,
  not inside JSX.
- Run `npm run typecheck` and `npm run lint` before opening a PR.
- Add or update types in `types/resume.ts` for any schema change, and update
  `lib/validation/schema.ts` (the Zod schema) to match.
- UI changes should keep templates ATS-friendly: no skill bars, no
  decorative icons in the resume output itself, selectable text only.

## Pull requests

- Keep PRs focused on one change.
- Describe what you tested (GitHub import, PDF export, etc.) in the PR
  description, since much of this app depends on external services
  (GitHub API, local Ollama) that CI can't easily exercise.

## Reporting bugs / suggesting features

Please open a GitHub issue with steps to reproduce (for bugs) or a clear
description of the use case (for features).
