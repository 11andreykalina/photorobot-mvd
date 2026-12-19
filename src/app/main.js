(function () {
  const form = document.getElementById("feature-form");
  const defaults = window.PortraitCatalog.defaults;

  function readValues() {
    return Object.fromEntries(new FormData(form).entries());
  }

  function updatePortrait() {
    window.PortraitRenderer.render(readValues());
    window.PortraitExport.report("Изменения применяются сразу.", false);
  }

  for (const [name, value] of Object.entries(defaults)) {
    form.elements[name].value = value;
  }

  form.addEventListener("change", updatePortrait);
  form.elements.age.addEventListener("input", updatePortrait);

  document.getElementById("reset").addEventListener("click", () => {
    for (const [name, value] of Object.entries(defaults)) {
      form.elements[name].value = value;
    }
    updatePortrait();
    window.PortraitExport.report("Параметры возвращены к исходным.", false);
  });

  updatePortrait();
  window.PortraitEvolution.init();
})();
