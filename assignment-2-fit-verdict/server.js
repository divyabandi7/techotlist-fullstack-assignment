const express = require("express");
const path = require("path");
const { extractSkills } = require("./lib/aiClient");
const { generateVerdict } = require("./lib/verdict");
const { compareSkills } = require("./lib/compare");
const { categorizeSkills } = require("./lib/categorize");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/verdict", async (req, res) => {
  try {
    const { resume, jd } = req.body || {};
    if (!resume || !jd) {
      return res.status(400).json({ error: "Both resume and job description text are required." });
    }

    const [resumeResult, jdResult] = await Promise.all([
      extractSkills(resume, "Resume"),
      extractSkills(jd, "Job Description"),
    ]);

    const jdSkills = jdResult.skills;
    const { matched, missing, matchPercent } = compareSkills(resumeResult.skills, jdSkills);

    const verdictResult = await generateVerdict({
      resumeSkills: resumeResult.skills,
      jdSkills,
      matched,
      missing,
      matchPercent,
    });

    res.json({
      resumeSkills: resumeResult.skills,
      jdSkills,
      matched,
      missing,
      matchPercent,
      matchedByCategory: categorizeSkills(matched),
      missingByCategory: categorizeSkills(missing),
      verdict: verdictResult.verdict,
      reasons: verdictResult.reasons,
      source: verdictResult.source,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong while generating the verdict." });
  }
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Fit Verdict running on http://localhost:${PORT}`));
