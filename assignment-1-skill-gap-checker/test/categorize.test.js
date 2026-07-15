const test = require("node:test");
const assert = require("node:assert");
const { categorizeSkills } = require("../lib/categorize");

test("groups known skills under their taxonomy category", () => {
  const grouped = categorizeSkills(["React", "AWS", "PostgreSQL"]);
  assert.deepStrictEqual(grouped["Frontend"], ["React"]);
  assert.deepStrictEqual(grouped["Cloud & DevOps"], ["AWS"]);
  assert.deepStrictEqual(grouped["Database"], ["PostgreSQL"]);
});

test("buckets unrecognized skills under Other instead of dropping them", () => {
  const grouped = categorizeSkills(["SomeNicheTool"]);
  assert.deepStrictEqual(grouped["Other"], ["SomeNicheTool"]);
});

test("returns an empty object for an empty skill list", () => {
  assert.deepStrictEqual(categorizeSkills([]), {});
});
