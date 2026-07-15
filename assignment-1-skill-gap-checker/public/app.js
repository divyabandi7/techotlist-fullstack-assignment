const compareBtn = document.getElementById("compareBtn");
const statusEl = document.getElementById("status");
const results = document.getElementById("results");
const scoreCircle = document.getElementById("scoreCircle");
const scoreValue = document.getElementById("scoreValue");
const sourceNote = document.getElementById("sourceNote");
const matchedChips = document.getElementById("matchedChips");
const missingChips = document.getElementById("missingChips");
const resumeChips = document.getElementById("resumeChips");
const jdChips = document.getElementById("jdChips");

// Wire up "Upload .txt" -> populate the matching textarea via FileReader.
function wireFileUpload(fileInputId, textareaId) {
  const input = document.getElementById(fileInputId);
  const textarea = document.getElementById(textareaId);
  input.addEventListener("change", () => {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      textarea.value = reader.result;
    };
    reader.onerror = () => {
      statusEl.textContent = "Could not read that file. Please try a plain .txt file.";
      statusEl.className = "status error";
    };
    reader.readAsText(file);
  });
}
wireFileUpload("resumeFile", "resume");
wireFileUpload("jdFile", "jd");

function renderChips(container, items, className, emptyText) {
  container.innerHTML = "";
  if (!items.length) {
    const p = document.createElement("p");
    p.className = "empty-note";
    p.textContent = emptyText;
    container.appendChild(p);
    return;
  }
  for (const item of items) {
    const chip = document.createElement("span");
    chip.className = `chip ${className}`;
    chip.textContent = item;
    container.appendChild(chip);
  }
}

// Renders skills grouped by category, e.g. { Frontend: ["React"], Cloud & DevOps: ["AWS"] }
function renderGroupedChips(container, groupedObj, className, emptyText) {
  container.innerHTML = "";
  const categories = Object.keys(groupedObj);
  if (!categories.length) {
    const p = document.createElement("p");
    p.className = "empty-note";
    p.textContent = emptyText;
    container.appendChild(p);
    return;
  }
  for (const category of categories) {
    const group = document.createElement("div");
    group.className = "chip-group";

    const label = document.createElement("span");
    label.className = "chip-group-label";
    label.textContent = category;
    group.appendChild(label);

    const chipsWrap = document.createElement("div");
    chipsWrap.className = "chips";
    for (const item of groupedObj[category]) {
      const chip = document.createElement("span");
      chip.className = `chip ${className}`;
      chip.textContent = item;
      chipsWrap.appendChild(chip);
    }
    group.appendChild(chipsWrap);
    container.appendChild(group);
  }
}

compareBtn.addEventListener("click", async () => {
  const resume = document.getElementById("resume").value.trim();
  const jd = document.getElementById("jd").value.trim();

  if (!resume || !jd) {
    statusEl.textContent = "Please fill in both resume and job description.";
    statusEl.className = "status error";
    return;
  }

  compareBtn.disabled = true;
  statusEl.textContent = "Analyzing skills...";
  statusEl.className = "status";
  results.classList.add("hidden");

  try {
    const res = await fetch("/api/compare", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ resume, jd }),
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "Request failed");

    scoreValue.textContent = `${data.matchPercent}%`;
    scoreCircle.style.background = `conic-gradient(var(--green) ${data.matchPercent * 3.6}deg, var(--border) 0deg)`;
    sourceNote.textContent = data.source === "ai" ? "Skills extracted using AI (Claude)" : "Skills extracted using local heuristic matcher (no API key configured)";

    renderGroupedChips(matchedChips, data.matchedByCategory, "matched", "No matched skills.");
    renderGroupedChips(missingChips, data.missingByCategory, "missing", "No missing skills — full match!");
    renderChips(resumeChips, data.resumeSkills, "neutral", "No skills detected in resume.");
    renderChips(jdChips, data.jdSkills, "neutral", "No skills detected in job description.");

    results.classList.remove("hidden");
    statusEl.textContent = "";
  } catch (err) {
    statusEl.textContent = err.message || "Something went wrong.";
    statusEl.className = "status error";
  } finally {
    compareBtn.disabled = false;
  }
});
