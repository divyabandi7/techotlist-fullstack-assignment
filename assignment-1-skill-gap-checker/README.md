# Assignment 1 — Skill Gap Checker

Compares a resume against a job description and reports matched skills, missing skills, and a match percentage. Skill extraction is AI-powered (Claude) when an API key is configured, and automatically falls back to a local heuristic taxonomy matcher otherwise — so the app runs and demos with zero setup.

## Run it

```bash
npm install
npm start
```

Open http://localhost:3001. The form comes pre-filled with the example from the assignment brief — click **Compare Skills**.

## Enable real AI extraction (optional)

```bash
cp .env.example .env
# then edit .env and set ANTHROPIC_API_KEY=sk-ant-...
PORT=3001 ANTHROPIC_API_KEY=sk-ant-... npm start
```

Without a key, `lib/aiClient.js` falls back to `lib/skillsTaxonomy.js`, a curated list of ~55 common technical skills matched via regex. See the top-level README for the full rationale.

## Project structure

- `server.js` — Express server, single `/api/compare` endpoint.
- `lib/aiClient.js` — calls Claude if configured, else heuristic fallback.
- `lib/skillsTaxonomy.js` — fallback skill dictionary.
- `public/` — static frontend (vanilla HTML/CSS/JS, no build step).
