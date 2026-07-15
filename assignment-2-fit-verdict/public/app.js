const verdictBtn = document.getElementById("verdictBtn");
const statusEl = document.getElementById("status");
const results = document.getElementById("results");
const verdictBadge = document.getElementById("verdictBadge");
const matchPercentNote = document.getElementById("matchPercentNote");
const reasonsList = document.getElementById("reasonsList");
const sourceNote = document.getElementById("sourceNote");
const matchedChips = document.getElementById("matchedChips");
const missingChips = document.getElementById("missingChips");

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

function verdictClass(verdict) {
  const v = (verdict || "").toLowerCase();
  if (v.includes("qualified")) return "qualified";
  if (v.includes("almost")) return "almost";
  return "notyet";
}

// Renders skills grouped by category, e.g. { Frontend: ["React"], Cloud & DevOps: ["AWS"] }
function renderGroupedChips(container, groupedObj, className, emptyText) {
  container.innerHTML = "";
  const categories = Object.keys(groupedObj || {});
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

verdictBtn.addEventListener("click", async () => {
  const resume = document.getElementById("resume").value.trim();
  const jd = document.getElementById("jd").value.trim();

  if (!resume || !jd) {
    statusEl.textContent = "Please fill in both resume and job description.";
    statusEl.className = "status error";
    return;
  }

  verdictBtn.disabled = true;
  statusEl.textContent = "Generating verdict...";
  statusEl.className = "status";
  results.classList.add("hidden");

  try {
    const res = await fetch("/api/verdict", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ resume, jd }),
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "Request failed");

    verdictBadge.textContent = data.verdict;
    verdictBadge.className = `verdict-badge ${verdictClass(data.verdict)}`;
    matchPercentNote.textContent = `Match percentage: ${data.matchPercent}%`;

    reasonsList.innerHTML = "";
    for (const reason of data.reasons) {
      const li = document.createElement("li");
      li.textContent = reason;
      reasonsList.appendChild(li);
    }

    sourceNote.textContent = data.source === "ai" ? "Verdict generated using AI (Claude)" : "Verdict generated using local heuristic rules (no API key configured)";

    renderGroupedChips(matchedChips, data.matchedByCategory, "matched", "No matched skills.");
    renderGroupedChips(missingChips, data.missingByCategory, "missing", "No missing skills — full match!");

    results.classList.remove("hidden");
    statusEl.textContent = "";
  } catch (err) {
    statusEl.textContent = err.message || "Something went wrong.";
    statusEl.className = "status error";
  } finally {
    verdictBtn.disabled = false;
  }
});
