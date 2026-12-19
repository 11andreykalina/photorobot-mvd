(function () {
  const svg = document.getElementById("portrait");
  const status = document.getElementById("status");

  function report(message, isError) {
    status.textContent = message;
    status.classList.toggle("status-error", Boolean(isError));
  }

  function serialize() {
    const copy = svg.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", "1280");
    copy.setAttribute("height", "1520");
    return new XMLSerializer().serializeToString(copy);
  }

  function download(blob, filename) {
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  function saveSvg() {
    try {
      download(new Blob([serialize()], { type: "image/svg+xml;charset=utf-8" }), "portret.svg");
      report("Векторный портрет сохранён в SVG.", false);
    } catch (error) {
      report("Не удалось сохранить SVG. Проверьте разрешения браузера.", true);
      console.error(error);
    }
  }

  function savePng() {
    let objectUrl;
    try {
      objectUrl = URL.createObjectURL(new Blob([serialize()], { type: "image/svg+xml;charset=utf-8" }));
      const image = new Image();
      image.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = 1280;
          canvas.height = 1520;
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Canvas is not available.");
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) {
              report("Браузер не смог сформировать PNG-файл.", true);
              return;
            }
            download(blob, "portret.png");
            report("Портрет сохранён в PNG (1280 × 1520).", false);
          }, "image/png");
        } catch (error) {
          URL.revokeObjectURL(objectUrl);
          report("Не удалось сформировать PNG-файл.", true);
          console.error(error);
        }
      };
      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        report("Не удалось подготовить изображение для экспорта.", true);
      };
      image.src = objectUrl;
    } catch (error) {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      report("Не удалось начать экспорт PNG.", true);
      console.error(error);
    }
  }

  document.getElementById("save-svg").addEventListener("click", saveSvg);
  document.getElementById("save-png").addEventListener("click", savePng);
  document.getElementById("print").addEventListener("click", () => window.print());

  window.PortraitExport = { report };
})();
