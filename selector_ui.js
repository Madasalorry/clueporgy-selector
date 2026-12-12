(function () {
  const css = ".crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 8px}" +
    ".crumb{font:12px system-ui,sans-serif;padding:3px 10px;border-radius:12px;border:1px solid rgba(128,128,128,.5);background:none;color:inherit}" +
    ".crumb.done{background:rgba(80,160,90,.22);cursor:pointer}.crumb.now{border-color:#7b4fd6;font-weight:600}.crumb.todo{opacity:.45}" +
    ".crumb-n{font:12px system-ui,sans-serif;opacity:.7;margin-left:auto}" +
    ".bar{height:4px;border-radius:2px;background:rgba(128,128,128,.3);margin:0 0 14px}.bar>i{display:block;height:100%;border-radius:2px;background:#7b4fd6}";
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);
  const LABEL = { hardware: "Controller", software: "Software", system: "OS", device: "Device", goal: "Goal" };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  window.crumbHTML = function (steps, resolved, cur) {
    const keys = steps.map(s => s.key);
    const ordered = ["hardware", "software", "system"];
    if (keys.includes("device")) ordered.push("device");
    ordered.push("goal");
    const doneCount = ordered.filter(k => resolved[k]).length;
    const curKey = cur >= 0 && steps[cur] ? steps[cur].key : null;
    const n = curKey ? ordered.indexOf(curKey) + 1 : ordered.length;
    const chips = ordered.map(k => {
      const j = keys.indexOf(k);
      const isNow = k === curKey;
      const isDone = !isNow && resolved[k];
      const text = LABEL[k] + (isDone ? ": " + esc(resolved[k]) : "");
      if (isDone && j >= 0) return `<button class="crumb done" data-j="${j}">${text}</button>`;
      return `<span class="crumb ${isNow ? "now" : isDone ? "done" : "todo"}">${text}</span>`;
    }).join("");
    const pct = Math.round((curKey ? doneCount : ordered.length) / ordered.length * 100);
    return `<div class="crumbs">${chips}<span class="crumb-n">Step ${n} of ${ordered.length}</span></div><div class="bar"><i style="width:${pct}%"></i></div>`;
  };
  window.crumbBind = function (app, go) {
    app.querySelectorAll(".crumb[data-j]").forEach(b => { b.onclick = () => go(+b.dataset.j); });
  };
})();
