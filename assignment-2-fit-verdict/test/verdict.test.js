const test = require("node:test");
const assert = require("node:assert");
const { generateVerdict } = require("../lib/verdict");

test("matches the brief's example: 60% match -> Almost There, 3 reasons", async () => {
  const result = await generateVerdict({
    resumeSkills: ["React", "TypeScript", "Redux", "JavaScript", "HTML", "CSS"],
    jdSkills: ["React", "TypeScript", "Redux", "AWS", "Docker"],
    matched: ["React", "TypeScript", "Redux"],
    missing: ["AWS", "Docker"],
    matchPercent: 60,
  });
  assert.strictEqual(result.verdict, "Almost There");
  assert.strictEqual(result.reasons.length, 3);
});

test("high match percentage yields Qualified", async () => {
  const result = await generateVerdict({
    resumeSkills: ["React", "TypeScript", "Redux", "AWS", "Docker"],
    jdSkills: ["React", "TypeScript", "Redux", "AWS", "Docker"],
    matched: ["React", "TypeScript", "Redux", "AWS", "Docker"],
    missing: [],
    matchPercent: 100,
  });
  assert.strictEqual(result.verdict, "Qualified");
});

test("low match percentage yields Not Yet", async () => {
  const result = await generateVerdict({
    resumeSkills: [],
    jdSkills: ["AWS", "Docker", "Kubernetes"],
    matched: [],
    missing: ["AWS", "Docker", "Kubernetes"],
    matchPercent: 0,
  });
  assert.strictEqual(result.verdict, "Not Yet");
});
