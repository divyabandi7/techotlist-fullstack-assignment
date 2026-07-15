const { callClaude } = require("./aiClient");

// Produces a hiring verdict + 3 supporting reasons. Uses Claude if
// configured, otherwise falls back to a threshold-based heuristic built
// from the matched/missing skill sets and match percentage.
async function generateVerdict({ resumeSkills, jdSkills, matched, missing, matchPercent }) {
  try {
    const result = await callClaude(
      'You are an expert technical recruiter assistant. Given a comparison between a candidate resume and a job description, produce a hiring verdict and supporting reasons. Respond with strict JSON only, no prose, no markdown fences: {"verdict": "Qualified" | "Almost There" | "Not Yet", "reasons": ["reason 1", "reason 2", "reason 3"]}. Each reason must be concise (max 20 words), specific, and reference actual skill names where relevant. Provide exactly 3 reasons.',
      `Resume skills: ${resumeSkills.join(", ") || "none detected"}\nJD required skills: ${jdSkills.join(", ") || "none detected"}\nMatched skills: ${matched.join(", ") || "none"}\nMissing skills: ${missing.join(", ") || "none"}\nMatch percentage: ${matchPercent}%`
    );
    if (result && result.verdict && Array.isArray(result.reasons) && result.reasons.length) {
      return { verdict: result.verdict, reasons: result.reasons.slice(0, 3), source: "ai" };
    }
  } catch (err) {
    console.error("AI verdict failed, falling back to heuristic:", err.message);
  }

  let verdict;
  if (matchPercent >= 75) verdict = "Qualified";
  else if (matchPercent >= 40) verdict = "Almost There";
  else verdict = "Not Yet";

  const reasons = [];
  reasons.push(
    matched.length
      ? `Strong experience in ${matched.slice(0, 3).join(", ")}.`
      : "No overlapping skills found between resume and job description."
  );
  reasons.push(`Match percentage of ${matchPercent}% against the required skill set.`);
  reasons.push(
    missing.length
      ? `Missing experience with ${missing.slice(0, 3).join(", ")}.`
      : "Candidate covers all required skills listed in the job description."
  );

  return { verdict, reasons, source: "heuristic" };
}

module.exports = { generateVerdict };
