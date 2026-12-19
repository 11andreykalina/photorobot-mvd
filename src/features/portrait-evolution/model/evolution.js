(function () {
  const catalog = window.PortraitCatalog;
  const evolutionView = document.getElementById("evolution-view");
  const portraitStage = document.querySelector(".portrait-stage");
  const candidateGrid = document.getElementById("candidate-grid");
  const evolveButton = document.getElementById("evolve");
  const selectionCount = document.getElementById("selection-count");
  const generationLabel = document.getElementById("generation-label");
  let generation = 1;
  let candidates = [];
  let selectedCandidates = new Set();
  let database = [];

  function randomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function makeFromDatabase(index) {
    if (database.length) {
      return {
        id: String(database[index % database.length].id),
        values: database[index % database.length]
      };
    }
    return null;
  }

  function breedCandidate(index) {
    const selected = candidates.filter((candidate) => selectedCandidates.has(candidate.id));
    if (!selected.length) return makeFromDatabase(generation * 100 + index);

    const parent = selected[index % selected.length].values;
    const fallback = makeFromDatabase(generation * 100 + index)?.values || catalog.defaults;
    const keys = [
      "face", "age", "tone", "chin", "hair", "hairColor", "brows",
      "eyes", "nose", "mouth", "facialHair", "glasses", "mark"
    ];
    const values = { ...fallback };
    keys.forEach((key) => {
      values[key] = Math.random() < 0.72
        ? parent[key]
        : (fallback[key] ?? catalog.defaults[key]);
    });
    if (keyError(values)) return makeFromDatabase(generation * 100 + index);
    return { id: "bred-" + generation + "-" + index + "-" + Date.now(), values };
  }

  function keyError(values) {
    return !values.face || !values.eyes || !values.nose || !values.hair;
  }

  function makeCandidate(seed) {
    const dbCandidate = makeFromDatabase(seed);
    if (dbCandidate) return dbCandidate;

    const source = {
      ...catalog.defaults,
      face: randomItem(Object.keys(catalog.faceShapes)),
      hair: randomItem(Object.keys(catalog.hair)),
      brows: randomItem(Object.keys(catalog.eyebrows)),
      eyes: randomItem(Object.keys(catalog.eyes)),
      nose: randomItem(Object.keys(catalog.noses)),
      mouth: randomItem(Object.keys(catalog.mouths)),
      chin: randomItem(["balanced", "narrow", "square", "cleft"]),
      hairColor: randomItem(Object.keys(catalog.hairColors)),
      facialHair: randomItem(["none", "none", "stubble", "mustache", "beard", "goatee"]),
      age: String(24 + ((seed * 7 + candidates.length * 5) % 45))
    };
    return { id: seed + "-" + candidates.length + "-" + Math.random().toString(36).slice(2), values: source };
  }

  function candidateSvg(candidate) {
    const values = candidate.values;
    const facePath = catalog.faceShapes[values.face];
    const hair = catalog.hair[values.hair];
    const hairColor = catalog.hairColors[values.hairColor];
    const eyes = catalog.eyes[values.eyes];
    const brows = catalog.eyebrows[values.brows];
    const faceIndex = Object.keys(catalog.faceShapes).indexOf(values.face);
    const fill = ["#bbb7b1", "#c7c3bd", "#aaa69f", "#d0ccc5", "#9f9b95"][faceIndex];

    return '<svg viewBox="0 0 640 760" aria-hidden="true">' +
      '<rect width="640" height="760" fill="#efede7"/>' +
      '<path d="M47 760c10-113 83-174 188-198h170c105 24 178 85 188 198H47Z" fill="#343434"/>' +
      '<path d="M267 450h106v134c-25 34-81 34-106 0V450Z" fill="#b9b6b0"/>' +
      '<g fill="' + hairColor + '">' + hair.back + '</g>' +
      '<path d="' + facePath + '" fill="' + fill + '" stroke="#62615e" stroke-width="2"/>' +
      '<g fill="' + hairColor + '">' + hair.front + '</g>' +
      '<g fill="#484744" stroke="#454441" stroke-width="1.2">' + brows + '</g>' +
      '<g stroke="#4a4946" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + eyes + '</g>' +
      '<g fill="none" stroke="#686662" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><path d="M320 313c-2 34-10 66-17 94 8 9 21 13 34 8"/></g>' +
      '</svg>';
  }

  function generateCandidates() {
    candidates = [];
    selectedCandidates.clear();
    for (let index = 0; index < 12; index++) {
      candidates.push(generation === 1
        ? makeCandidate(generation * 100 + index)
        : breedCandidate(index));
    }
    renderCandidates();
  }

  function renderCandidates() {
    candidateGrid.innerHTML = "";
    candidates.forEach((candidate, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "candidate-card";
      card.dataset.id = candidate.id;
      card.setAttribute("aria-label", "Выбрать похожий портрет " + (index + 1));
      card.innerHTML = '<span class="candidate-number">' + String(index + 1).padStart(2, "0") + '</span>' +
        candidateSvg(candidate) +
        '<span class="candidate-score">Выбрать</span>';
      card.addEventListener("click", () => {
        if (selectedCandidates.has(candidate.id)) {
          selectedCandidates.delete(candidate.id);
        } else if (selectedCandidates.size < 4) {
          selectedCandidates.add(candidate.id);
        }
        card.classList.toggle("selected", selectedCandidates.has(candidate.id));
        selectionCount.textContent = "Выбрано лиц: " + selectedCandidates.size;
        evolveButton.disabled = selectedCandidates.size === 0;
      });
      candidateGrid.appendChild(card);
    });
  }

  function setMode(mode) {
    const evolution = mode === "evolve";
    evolutionView.hidden = !evolution;
    portraitStage.hidden = evolution;
    document.getElementById("mode-compose").classList.toggle("active", !evolution);
    document.getElementById("mode-evolve").classList.toggle("active", evolution);
    document.getElementById("mode-compose").setAttribute("aria-selected", String(!evolution));
    document.getElementById("mode-evolve").setAttribute("aria-selected", String(evolution));
    document.getElementById("preview-title").textContent = evolution ? "Целостный отбор лиц" : "Предварительный просмотр";
  }

  async function init() {
    document.getElementById("mode-compose").addEventListener("click", () => setMode("compose"));
    document.getElementById("mode-evolve").addEventListener("click", () => setMode("evolve"));
    evolveButton.addEventListener("click", () => {
      generation += 1;
      generationLabel.textContent = "ПОКОЛЕНИЕ " + generation;
      generateCandidates();
      window.PortraitExport.report("Создано следующее поколение на основе выбранных лиц.", false);
    });
    try {
      const response = await fetch("./src/entities/portrait/assets/database.json");
      if (!response.ok) throw new Error("Database HTTP " + response.status);
      const rows = await response.json();
      if (Array.isArray(rows) && rows.length === 2000) database = rows;
    } catch (error) {
      console.warn("Portrait database unavailable, using generated fallback.", error);
    }
    generateCandidates();
  }

  window.PortraitEvolution = { init };
})();
