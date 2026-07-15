const test = require("node:test");
const assert = require("node:assert");
const { heuristicExtractSkills } = require("../lib/aiClient");

test("extracts known technical skills from free text", () => {
  const skills = heuristicExtractSkills("Experienced with React, TypeScript, Redux, and Docker on AWS.");
  assert.ok(skills.includes("React"));
  assert.ok(skills.includes("TypeScript"));
  assert.ok(skills.includes("Redux"));
  assert.ok(skills.includes("Docker"));
  assert.ok(skills.includes("AWS"));
});

test("does not false-positive on unrelated text", () => {
  const skills = heuristicExtractSkills("I enjoy hiking and painting on weekends.");
  assert.strictEqual(skills.length, 0);
});

test("returns an empty array for empty input", () => {
  assert.deepStrictEqual(heuristicExtractSkills(""), []);
});

test("does not duplicate a skill mentioned multiple times", () => {
  const skills = heuristicExtractSkills("React React React");
  assert.strictEqual(skills.filter((s) => s === "React").length, 1);
});
