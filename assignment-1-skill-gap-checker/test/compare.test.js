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

test("returns 0% when the JD has no skills", () => {
  const { matchPercent, matched, missing } = compareSkills(["React"], []);
  assert.strictEqual(matchPercent, 0);
  assert.deepStrictEqual(matched, []);
  assert.deepStrictEqual(missing, []);
});

test("returns 100% when every JD skill is present in the resume", () => {
  const { matchPercent } = compareSkills(["React", "AWS"], ["React", "AWS"]);
  assert.strictEqual(matchPercent, 100);
});

test("comparison is case-insensitive", () => {
  const { matched } = compareSkills(["react"], ["React"]);
  assert.deepStrictEqual(matched, ["React"]);
});
