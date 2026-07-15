const test = require("node:test");
const assert = require("node:assert");
const { compareSkills } = require("../lib/compare");

test("matches the exact example from the assignment brief", () => {
  const resumeSkills = ["React", "JavaScript", "TypeScript", "Redux", "HTML", "CSS"];
  const jdSkills = ["React", "TypeScript", "Redux", "AWS", "Docker"];

  const { matched, missing, matchPercent } = compareSkills(resumeSkills, jdSkills);

  assert.deepStrictEqual([...matched].sort(), ["React", "Redux", "TypeScript"].sort());
  assert.deepStrictEqual([...missing].sort(), ["AWS", "Docker"].sort());
  assert.strictEqual(matchPercent, 60);
});
