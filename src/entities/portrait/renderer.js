(function () {
  const catalog = window.PortraitCatalog;
  const elements = {
    face: document.getElementById("face-shape"),
    clip: document.getElementById("face-clip-shape"),
    shadow: document.getElementById("face-shadow"),
    hairBack: document.getElementById("hair-back"),
    hairFront: document.getElementById("hair-front"),
    ears: document.getElementById("ears"),
    brows: document.getElementById("eyebrows"),
    eyes: document.getElementById("portrait-eyes"),
    nose: document.getElementById("portrait-nose"),
    mouth: document.getElementById("portrait-mouth"),
    chin: document.getElementById("chin-mark"),
    facialHair: document.getElementById("facial-hair"),
    glasses: document.getElementById("portrait-glasses"),
    mark: document.getElementById("special-mark"),
    ageLines: document.getElementById("forehead-lines"),
    ageOutput: document.getElementById("age-value"),
    featureCount: document.getElementById("feature-count"),
    portrait: document.getElementById("portrait")
  };

  function setGradientStops(id, colors) {
    const stops = document.querySelectorAll("#" + id + " stop");
    colors.forEach((color, index) => stops[index].setAttribute("stop-color", color));
  }

  function ageLabel(age) {
    const lastTwo = age % 100;
    const last = age % 10;
    if (lastTwo >= 11 && lastTwo <= 14) return age + " лет";
    if (last === 1) return age + " год";
    if (last >= 2 && last <= 4) return age + " года";
    return age + " лет";
  }

  function chinMarkup(chin) {
    const marks = {
      balanced: "",
      narrow: '<path d="M296 487c9 8 17 12 24 12s15-4 24-12M304 497c6 4 11 6 16 6s10-2 16-6" stroke-width="1.3" opacity=".52"/>',
      square: '<path d="M268 470c16 18 34 27 52 27s36-9 52-27" stroke-width="1.8" opacity=".5"/>',
      cleft: '<path d="M320 482c-4 8-4 15 0 21m-5-20h10" stroke-width="1.6" opacity=".75"/>'
    };
    return marks[chin] || marks.balanced;
  }

  function ageMarkup(age) {
    if (age < 30) return "";
    const strength = Math.min(0.65, 0.18 + (age - 30) * 0.012);
    const lines = [
      '<path d="M259 234c17-5 34-6 51-3m20 0c17-3 34-2 51 3"/>',
      '<path d="M220 347c11 9 20 20 25 33m155-33c-11 9-20 20-25 33"/>',
      '<path d="M251 373c14 5 26 6 39 5m60-5c-14 5-26 6-39 5"/>'
    ];
    if (age >= 48) {
      lines.push('<path d="M278 464c13 4 27 6 42 6s29-2 42-6M286 477c11 3 22 4 34 4s23-1 34-4"/>');
    }
    if (age >= 62) {
      lines.push('<path d="M269 255c12-3 23-3 35-1m27 0c12-2 23-2 35 1M231 362l-14 9m192-9 14 9"/>');
    }
    return '<g opacity="' + strength.toFixed(2) + '" fill="none" stroke="#6b6863" stroke-width="1.2" stroke-linecap="round">' + lines.join("") + "</g>";
  }

  function render(values) {
    const facePath = catalog.faceShapes[values.face];
    const hairStyle = catalog.hair[values.hair];
    const tone = catalog.tones[values.tone];
    const hairColor = catalog.hairColors[values.hairColor];
    const age = Number(values.age);

    elements.face.setAttribute("d", facePath);
    elements.clip.setAttribute("d", facePath);
    elements.shadow.setAttribute("d", "M322 123c71 28 112 90 119 177 7 91-25 160-80 194 23-53 34-108 32-166-3-93-26-157-71-205Z");
    setGradientStops("graphite-face", tone.face);
    setGradientStops("graphite-neck", tone.neck);
    elements.ears.querySelectorAll("path").forEach((path) => path.setAttribute("fill", tone.ear));

    elements.hairBack.innerHTML = hairStyle.back;
    elements.hairFront.innerHTML = hairStyle.front;
    elements.hairBack.setAttribute("fill", hairColor);
    elements.hairFront.setAttribute("fill", hairColor);
    elements.brows.innerHTML = catalog.eyebrows[values.brows];
    elements.eyes.innerHTML = catalog.eyes[values.eyes];
    elements.nose.innerHTML = '<path d="' + catalog.noses[values.nose] + '" stroke-width="3.3"/><path d="M298 401c7 5 14 7 22 7s15-2 22-7" stroke-width="1.5" opacity=".65"/>';
    elements.mouth.innerHTML = catalog.mouths[values.mouth];
    elements.chin.innerHTML = chinMarkup(values.chin);
    elements.facialHair.innerHTML = catalog.facialHair[values.facialHair];
    elements.glasses.innerHTML = catalog.glasses[values.glasses];
    elements.mark.innerHTML = catalog.marks[values.mark];
    elements.ageLines.innerHTML = ageMarkup(age);
    elements.ageOutput.value = ageLabel(age);
    elements.ageOutput.textContent = ageLabel(age);

    const changed = Object.entries(catalog.defaults).filter(([key, value]) => values[key] !== value).length;
    elements.featureCount.textContent = String(changed).padStart(2, "0");
    elements.portrait.setAttribute("aria-label", "Схематичный портрет, возраст на вид " + ageLabel(age));
  }

  window.PortraitRenderer = { render };
})();
