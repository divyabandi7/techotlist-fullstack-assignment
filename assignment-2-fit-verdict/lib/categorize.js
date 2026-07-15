const TAXONOMY = require("./skillsTaxonomy");

// Groups a flat list of skill names into { category: [skills] }, using the
// taxonomy for known skills and bucketing anything AI-extracted-but-unknown
// (e.g. a niche tool not in our list) under "Other" rather than dropping it.
function categorizeSkills(skills) {
  const grouped = {};
  for (const skill of skills) {
    const entry = TAXONOMY.find((t) => t.name.toLowerCase() === skill.toLowerCase());
    const category = entry ? entry.category : "Other";
    if (!grouped[category]) grouped[category] = [];
    grouped[category].push(skill);
  }
  return grouped;
}

module.exports = { categorizeSkills };
