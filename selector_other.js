// Shared logic for the main menu (top 15 combos) and the "Other" panel (two dropdowns: hardware, then software).
// Edit TOP15 to change the main menu. Pairs are [hardware, software] using the names in dj_compat_data.js.
(function (root) {
  const TOP15 = [
    ["Numark Mixtrack Pro FX", "Serato DJ"],
    ["Pioneer DDJ-FLX4", "Rekordbox"],
    ["Pioneer DDJ-FLX4", "djay"],
    ["Pioneer DDJ-FLX4", "Serato DJ"],
    ["Pioneer DDJ-FLX10", "Serato DJ"],
    ["Pioneer DDJ-1000", "Rekordbox"],
    ["Pioneer DDJ-1000", "djay"],
    ["NI Traktor Kontrol S3", "djay"],
    ["NI Traktor Kontrol S3", "Serato DJ"],
    ["NI Traktor Kontrol S3", "Ableton Live"],
    ["iPad (touch, no controller)", "djay"],
    ["iPad (touch, no controller)", "Serato DJ"],
    ["iPad (touch, no controller)", "Rekordbox"],
    ["Numark Mixtrack Pro FX", "djay"],
    ["Denon DJ SC Live 4", "Serato DJ"]
  ];
  const OK = s => s === "Y" || s === "P";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const HW_SUP = [["Pioneer DJ / AlphaTheta", /^Pioneer/], ["Native Instruments", /^NI /], ["Denon DJ", /^Denon/], ["Numark", /^Numark/],
    ["Ableton / Akai", /^(Ableton|Akai)/], ["Reloop", /^Reloop/], ["Hercules", /^Hercules/], ["Apple", /^(iPad|MacBook)/], ["Android", /^Android/], ["No controller", /^No controller/]];
  const SW_SUP = { "djay": "Algoriddim", "Serato DJ": "Serato", "Rekordbox": "AlphaTheta (Pioneer DJ)", "Ableton Live": "Ableton", "VirtualDJ": "Atomix", "Mixxx": "Mixxx (open source)", "Traktor Pro": "Native Instruments", "Traktor Play": "Native Instruments", "Engine DJ": "Denon DJ (inMusic)" };
  const supHw = n => (HW_SUP.find(([, re]) => re.test(n)) || ["Other suppliers"])[0];
  const supSw = n => SW_SUP[n] || "Other suppliers";
  const isTop = (h, s) => TOP15.some(([a, b]) => a === h && b === s);
  // A pair is valid only if the data flags Y/P for at least one OS (or for the given OS).
  const valid = (data, h, s, os) => { const e = data.compat[s] && data.compat[s][h]; return !!e && (os ? OK(e.os[os]) : Object.values(e.os).some(OK)); };
  const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
  const topHardware = (data, o = {}) => uniq(TOP15.filter(([h, s]) => (!o.sw || s === o.sw) && valid(data, h, s, o.os)).map(([h]) => h));
  const topSoftware = (data, o = {}) => uniq(TOP15.filter(([h, s]) => (!o.hw || h === o.hw) && valid(data, h, s, o.os)).map(([, s]) => s));
  const otherSoftware = (data, hw, os) => Object.keys(data.compat).filter(s => valid(data, hw, s, os) && !isTop(hw, s));
  const otherHardware = (data, os) => uniq(Object.values(data.compat).flatMap(t => Object.keys(t))).filter(h => otherSoftware(data, h, os).length);
  function group(list, sup) {
    const m = new Map();
    for (const x of list) { const g = sup(x); if (!m.has(g)) m.set(g, []); m.get(g).push(x); }
    return [...m].map(([g, items]) => [g, items.sort()]).sort((a, b) => (a[0] === "Other suppliers") - (b[0] === "Other suppliers") || a[0].localeCompare(b[0]));
  }
  // Adds the custom "Other" step. Returns true once a valid hardware+software pair has been chosen.
  function step(steps, resolved, data, os, key, title) {
    const s = { key, title, custom: "other", os, data };
    steps.push(s);
    if (resolved.otherHw && !otherHardware(data, os).includes(resolved.otherHw)) resolved.otherHw = undefined;
    if (!resolved.otherHw || (resolved.otherSw && !otherSoftware(data, resolved.otherHw, os).includes(resolved.otherSw))) resolved.otherSw = undefined;
    if (resolved.otherHw && resolved.otherSw) { resolved.hardware = resolved.otherHw; resolved.software = resolved.otherSw; s.done = true; return true; }
    return false;
  }
  const opts = groups => groups.map(([g, items]) => `<optgroup label="${esc(g)}">${items.map(i => `<option value="${esc(i)}">${esc(i)}</option>`).join("")}</optgroup>`).join("");
  function html(s, resolved) {
    const hwG = group(otherHardware(s.data, s.os), supHw);
    if (!hwG.length) return `<p class="note">No other valid combinations${s.os ? " for " + esc(s.os) : ""}.</p>`;
    const swList = resolved.otherHw ? otherSoftware(s.data, resolved.otherHw, s.os) : [];
    const sel = (html, v) => html.replace(`value="${esc(v)}"`, `value="${esc(v)}" selected`);
    return `<div class="other">
      <p class="note">Combinations outside the top 15. Only valid combinations are listed.</p>
      <p><label>Hardware<br><select id="other-hw"><option value="">Choose hardware…</option>${sel(opts(hwG), resolved.otherHw || "")}</select></label></p>
      <p><label>Software<br><select id="other-sw" ${resolved.otherHw ? "" : "disabled"}><option value="">${resolved.otherHw ? "Choose software…" : "Choose hardware first"}</option>${sel(opts(group(swList, supSw)), resolved.otherSw || "")}</select></label></p></div>`;
  }
  function bind(app, answers, render) {
    const h = app.querySelector("#other-hw"), w = app.querySelector("#other-sw");
    if (h) h.onchange = () => { answers.otherHw = h.value || undefined; answers.otherSw = undefined; render(); };
    if (w) w.onchange = () => { answers.otherSw = w.value || undefined; render(); };
  }
  // Full dropdown menus: every valid combination, with the popular (top 15) items first, then supplier sections.
  const allSoftware = (data, hw, os) => Object.keys(data.compat).filter(s => valid(data, hw, s, os));
  const allHardware = (data, os) => uniq(Object.values(data.compat).flatMap(t => Object.keys(t))).filter(h => allSoftware(data, h, os).length);
  function menuHardware(data) {
    const top = topHardware(data);
    const rest = group(allHardware(data).filter(h => !top.includes(h)), supHw);
    return (top.length ? [["Popular", top]] : []).concat(rest);
  }
  function menuSoftware(data, hw) {
    const top = topSoftware(data, { hw });
    const rest = group(allSoftware(data, hw).filter(s => !top.includes(s)), supSw);
    return (top.length ? [["Popular", top]] : []).concat(rest);
  }
  const DEFAULT_SW = ["djay", "Serato DJ", "Rekordbox", "Ableton Live"]; // the 4 main software choices, always listed
  root.SelOther = { DEFAULT_SW, opts, allHardware, allSoftware, menuHardware, menuSoftware, TOP15, isTop, valid, topHardware, topSoftware, otherHardware, otherSoftware, group, supHw, supSw, step, html, bind };
})(typeof window !== "undefined" ? window : globalThis);
