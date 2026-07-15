const TAXONOMY = require("./skillsTaxonomy");

// Fallback extractor: matches text against a curated skills taxonomy.
// Used automatically whenever no ANTHROPIC_API_KEY is configured, so the
// app is fully runnable and demoable without any AI credentials.
function heuristicExtractSkills(text) {
  if (!text) return [];
  const found = new Set();
  for (const skill of TAXONOMY) {
    for (const pattern of skill.patterns) {
      const re = new RegExp(pattern, "i");
      if (re.test(text)) {
        found.add(skill.name);
        break;
      }
    }
  }
  return Array.from(found);
}

async function callClaude(systemPrompt, userPrompt) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  const model = process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-20241022";
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Claude API error ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text || "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Could not parse JSON from Claude response");
  return JSON.parse(jsonMatch[0]);
}

// Extracts a normalized list of technical skills from free text.
// Tries the Claude API first (if configured), and transparently falls
// back to the local heuristic taxonomy on any failure or missing key.
async function extractSkills(text, label) {
  try {
    const result = await callClaude(
      'You are a precise skill-extraction engine for a recruiting tool. Extract only concrete technical skills, programming languages, frameworks, libraries, tools, databases, and cloud/platform technologies mentioned in the given text. Do not include soft skills, job titles, or company names. Normalize each skill to its common name (e.g. "React", "Node.js", "AWS", "TypeScript"). Respond with strict JSON only, no prose, no markdown fences: {"skills": ["Skill1", "Skill2"]}',
      `${label} text:\n"""\n${text}\n"""`
    );
    if (result && Array.isArray(result.skills)) {
      return { skills: result.skills, source: "ai" };
    }
  } catch (err) {
    console.error("AI extraction failed, falling back to heuristic:", err.message);
  }
  return { skills: heuristicExtractSkills(text), source: "heuristic" };
}

module.exports = { extractSkills, heuristicExtractSkills, callClaude };
