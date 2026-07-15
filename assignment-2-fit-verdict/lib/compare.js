// Pure comparison logic, split out from server.js so it can be unit
// tested directly without spinning up an HTTP server.
function compareSkills(resumeSkills, jdSkills) {
  const resumeSet = new Set(resumeSkills.map((s) => s.toLowerCase()));
  const matched = jdSkills.filter((s) => resumeSet.has(s.toLowerCase()));
  const missing = jdSkills.filter((s) => !resumeSet.has(s.toLowerCase()));
  const matchPercent = jdSkills.length ? Math.round((matched.length / jdSkills.length) * 100) : 0;
  return { matched, missing, matchPercent };
}

module.exports = { compareSkills };
