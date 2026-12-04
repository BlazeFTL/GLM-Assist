(() => {
  if (window.top !== window || globalThis.__glmUi) return;
  globalThis.__glmUi = true;

  const CSS = `#sidebar[data-mobile="true"][data-collapsed="false"] [class*="w-[238px]"]{width:clamp(238px,60vw,420px)!important}`;
  const GA = (globalThis.GA = globalThis.GA || {});
  const tries = new WeakMap();
  const LAYERS = '[data-radix-popper-content-wrapper],[role="dialog"][data-state="open"],[role="alertdialog"][data-state="open"],[role="menu"][data-state="open"],[role="listbox"][data-state="open"]';
  const AUTH = /^\/(auth|verify|verify_email|reset-password|error|oauth|callback|webdev|checkout|success)/;

  function shown(n) {
    if (!n || !n.isConnected || n.closest("[hidden],[inert]")) return false;
    const r = n.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(n);
    return s.visibility !== "hidden" && s.display !== "none";
  }

  function onTop(n) {
    const r = n.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
    for (const t of document.elementsFromPoint(x, y)) {
      if (t.id === "ga-eb-host") continue;
      return t === n || n.contains(t);
    }
    return false;
  }

  function layers() {
    const out = [];
    for (const n of document.querySelectorAll(LAYERS)) {
      if (n.querySelector('[role="tooltip"]')) continue;
      const c = n.hasAttribute("data-radix-popper-content-wrapper") ? n.firstElementChild : n;
      if (!c || c.getAttribute("data-state") === "closed" || !shown(n)) continue;
      out.push(n);
    }
    return out;
  }

  function closeLayer() {
    const all = layers();
    if (!all.length) return false;
    const top = all[all.length - 1];
    const k = (tries.get(top) || 0) + 1;
    tries.set(top, k);
    if (k === 1) {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", keyCode: 27, which: 27, bubbles: true, cancelable: true }));
      return true;
    }
    if (k === 2) {
      const b = [...top.querySelectorAll('button[aria-label^="Close"]')].find(shown) || document.querySelector('[aria-haspopup][aria-expanded="true"]');
      if (b) {
        b.click();
        return true;
      }
    }
    return false;
  }

  function sidebarOpen() {
    const sb = document.getElementById("sidebar");
    return !!sb && sb.dataset.mobile === "true" && sb.dataset.collapsed === "false" && shown(sb);
  }

  function closeSidebar() {
    const sb = document.getElementById("sidebar");
    const b = [...sb.querySelectorAll('[aria-label="Toggle sidebar"]')].find(shown);
    if (b) {
      b.click();
      return true;
    }
    const bd = sb.previousElementSibling;
    if (bd) {
      bd.click();
      return true;
    }
    return false;
  }

  function closePanel() {
    const skip = '[data-slot="notification-viewport"],#sidebar,#ga-eb-host';
    const list = [...document.querySelectorAll('button[aria-label^="Close"]')].filter((b) => !b.closest(skip) && shown(b) && onTop(b));
    const hit = list.find((b) => /preview/i.test(b.getAttribute("aria-label"))) || list[0];
    if (hit) {
      hit.click();
      return true;
    }
    const w = document.querySelector(".workspaceContent");
    if (!w) return false;
    const x = [...w.querySelectorAll("button")].find((b) => b.querySelector('svg[data-icon="x-close"]') && shown(b) && onTop(b));
    if (!x) return false;
    x.click();
    return true;
  }

  function goHome() {
    const b = document.getElementById("sidebar-new-chat-button");
    if (b) {
      b.click();
      return true;
    }
    try {
      history.pushState(history.state, "", "/");
      dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
      return true;
    } catch {
      return false;
    }
  }

  GA.nav = {
    back(canGoBack) {
      if (closeLayer()) return true;
      if (sidebarOpen() && closeSidebar()) return true;
      if (closePanel()) return true;
      const p = location.pathname;
      if (!canGoBack && p !== "/" && p !== "" && !AUTH.test(p)) return goHome();
      return false;
    }
  };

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
