# Techotlist Connects — Full Stack Developer Take-Home Assignments

Two small full-stack apps, submitted as separate self-contained projects per the assignment brief:

- **`assignment-1-skill-gap-checker/`** — Matched Skills, Missing Skills, Match Percentage.
- **`assignment-2-fit-verdict/`** — Verdict (Qualified / Almost There / Not Yet) + 3 reasons.

Each is a standalone Node/Express app with a plain HTML/CSS/JS frontend (no build step, nothing to compile) and its own `README.md` with run instructions.

## Quick start

```bash
cd assignment-1-skill-gap-checker && npm install && npm start   # http://localhost:3001
cd assignment-2-fit-verdict && npm install && npm start          # http://localhost:3002
```

Requires Node.js 18+ (uses the built-in `fetch`). Both forms are pre-filled with the example resume/JD from the assignment brief so they're demoable immediately.

## What's beyond the base brief

A few things added deliberately, on top of the minimum spec, to demonstrate broader engineering judgment:

- **Resume/JD input works two ways**: paste text directly, or click "Upload .txt" to load a file via the browser's `FileReader` API (no server-side file handling needed, so it stays dependency-free).
- **Skills are grouped by category** (Languages, Frontend, Backend, Database, Cloud & DevOps, Tools, Testing, etc.) in both apps, not shown as a flat list — closer to how a recruiter would actually want to scan results.
- **Automated test suite** (`npm test` in either folder) using Node's built-in `node:test` + `assert` — no extra dependency required. Tests assert the comparison logic reproduces the exact numbers from the brief's worked example (60% match, "Almost There" verdict), plus edge cases (0%, 100%, case-insensitivity, empty input).
- **Comparison and categorization logic live in standalone `lib/` modules** (`compare.js`, `categorize.js`) separate from the Express route handlers, specifically so they're unit-testable without spinning up a server.

## How AI integration works

Both apps extract skills via `lib/aiClient.js`, which:

1. If `ANTHROPIC_API_KEY` is set, calls Claude with a prompt that extracts a normalized skill list as strict JSON.
2. If the key is missing, or the API call fails for any reason, it transparently falls back to `lib/skillsTaxonomy.js` — a curated list of ~55 common technical skills matched against the text via regex.

Assignment 2 layers a second AI call on top (`lib/verdict.js`) that turns the matched/missing skill sets and match percentage into a verdict and three reasons, with the same AI → heuristic fallback pattern.

The UI always shows which mode produced the result ("Skills extracted using AI" vs "using local heuristic matcher"), so it's never ambiguous during a demo.

To turn on real AI extraction for either app:

```bash
cp .env.example .env
# edit .env: ANTHROPIC_API_KEY=sk-ant-...
```

## Assumptions

- Resume and JD are supplied as plain text pasted into a textarea, not file uploads (PDF/DOCX parsing was out of scope for the brief's examples, which are plain skill lists).
- "Skills" means concrete technical skills — languages, frameworks, tools, cloud/platform technologies — not soft skills, titles, or years of experience.
- Match percentage in Assignment 1 is `matched / total JD skills`, consistent with the brief's worked example (3 matched / 5 JD skills = 60%).
- A skill counts as "matched" via case-insensitive exact name comparison after normalization (e.g., the AI/heuristic layer maps "React.js" and "ReactJS" both to "React").

## Trade-offs

- **No framework/build step.** Chose plain Express + vanilla JS over Next.js/React to keep both apps trivially runnable (`npm install && npm start`, no bundler) and easy to read end-to-end in a live code review. Trade-off: less componentized frontend code than a React app would have.
- **Heuristic fallback instead of a hard AI dependency.** Since I don't have access to a live Anthropic API key for this submission, both apps ship in heuristic mode by default so they're fully functional to run and demo. The AI code path is real and wired up — it just needs a key to activate. This was a deliberate choice to keep the submission runnable for the reviewer without requiring credentials.
- **Two independent apps rather than one shared server.** Slightly more duplication (each has its own `package.json`, `server.js`, and a copy of `lib/aiClient.js` and `lib/skillsTaxonomy.js`), but it means each assignment can be run, reviewed, and deployed completely independently, matching how the brief frames them as two separate deliverables.
- **No database/persistence.** Each request is stateless — resume/JD text in, result out. Reasonable given the brief has no requirement to save history.
- **No auth or rate limiting.** Out of scope for a take-home demo; would add both before any real deployment.

## Deployment

Either app deploys as-is to Render, Railway, or Fly.io (any Node host) — set `ANTHROPIC_API_KEY` as an environment variable there if you want live AI mode in the deployed version. Not deployed here since no hosting credentials were provided as part of this repo.
