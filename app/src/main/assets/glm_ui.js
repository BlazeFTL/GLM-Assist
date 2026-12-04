(() => {
  if (window.top !== window || globalThis.__glmUi) return;
  globalThis.__glmUi = true;

  const CSS = `#sidebar[data-mobile="true"][data-collapsed="false"] [class*="w-[238px]"]{width:clamp(238px,60vw,420px)!important}`;
  const HEX = (n) => n.toString(16).padStart(2, "0");
  let styleEl = null;
  let cx = null;
  let last = "";

  function ensureStyle() {
    const p = document.documentElement;
    if (!p) return;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "ga-ui-style";
      styleEl.textContent = CSS;
    }
    if (styleEl.parentNode !== p) p.appendChild(styleEl);
  }

  function rgba(color) {
    if (!cx) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 1;
      cx = cv.getContext("2d", { willReadFrequently: true });
    }
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = "#000";
    cx.fillStyle = color;
    cx.fillRect(0, 0, 1, 1);
    return cx.getImageData(0, 0, 1, 1).data;
  }

  function solid(el) {
    for (let n = el; n; n = n.parentElement) {
      const d = rgba(getComputedStyle(n).backgroundColor);
      if (d[3] >= 250) return "#" + HEX(d[0]) + HEX(d[1]) + HEX(d[2]);
    }
    return "";
  }

  function report() {
    try {
      ensureStyle();
      if (!window.glmAssistUi) return;
      let el = null;
      for (const sel of ["#main", "main", "#app", "body"]) {
        el = document.querySelector(sel);
        if (el) break;
      }
      if (!el) return;
      const c = solid(el);
      if (c && c !== last) {
        last = c;
        window.glmAssistUi.postMessage(c);
      }
    } catch {}
  }

  ensureStyle();
  report();
  setInterval(report, 600);
  document.addEventListener("visibilitychange", report);
})();
