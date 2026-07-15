# Assignment 2 — Fit Verdict

Compares a resume against a job description and produces a verdict (**Qualified / Almost There / Not Yet**) with three concise supporting reasons. Reuses the same AI-pluggable skill extraction as Assignment 1, then feeds the matched/missing/match-percentage data into a verdict generator (Claude if configured, heuristic thresholds otherwise).

## Run it

```bash
npm install
npm start
```

Open http://localhost:3002. The form is pre-filled with the example from the assignment brief — click **Get Verdict**.

## Enable real AI verdicts (optional)

```bash
cp .env.example .env
# then edit .env and set ANTHROPIC_API_KEY=sk-ant-...
PORT=3002 ANTHROPIC_API_KEY=sk-ant-... npm start
```

## Heuristic fallback logic

When no API key is set, the verdict is derived from match percentage:

- **>= 75%** → Qualified
- **40–74%** → Almost There
- **< 40%** → Not Yet

Reasons are templated from the actual matched/missing skill lists, so they stay specific even without AI.

## Project structure

- `server.js` — Express server, single `/api/verdict` endpoint.
- `lib/aiClient.js` — shared skill extraction (Claude or heuristic).
- `lib/verdict.js` — verdict + reasons generation (Claude or heuristic).
- `lib/skillsTaxonomy.js` — fallback skill dictionary.
- `public/` — static frontend (vanilla HTML/CSS/JS, no build step).
