(function (root) {
  const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STATUS = { Y: "Confirmed", P: "Partial", U: "Unknown" };

  function build(sel, bundle) {
    bundle = bundle || root.PROMPT_BUNDLE || { guides: {}, hardware: {} };
    const guide = bundle.guides[[slug(sel.software), slug(sel.hardware), slug(sel.system)].join("/")];
    const ref = (bundle.hardware || {})[sel.hardware] || {};
    const L = [];
    L.push("# TASK",
      "You are helping me map my existing DJ cue points and loops to the setup below, step by step. Use only the guide in this prompt. Never invent menu names, limits, file paths or button names.",
      "", "## My setup (confirmed by me)",
      "- Software: " + sel.software, "- Controller: " + sel.hardware, "- Operating system: " + sel.system);
    if (sel.device) L.push("- Device: " + sel.device);
    if (sel.goal) L.push("- Goal: " + sel.goal);
    L.push("- Compatibility status: " + (STATUS[sel.status] || "Unknown"));
    if (sel.note) L.push("- Compatibility note: " + sel.note);
    if (sel.src && /^http/.test(sel.src)) L.push("- Compatibility source: " + sel.src);
    L.push("", "## Rules",
      "1. Ask me one question at a time and wait for my answer.",
      "2. Start by asking what I want to do: analyse, merge, reorder, back up or verify.",
      "3. Before any step that could overwrite cues or loops, tell me to back up my library first and wait for me to confirm.",
      "4. If the guide says Unknown, or does not cover something, say so plainly and ask me to check in the app. Do not guess or borrow steps from another app or operating system.",
      "5. If the status is Partial, explain the limitation from the compatibility note before we start.",
      "6. Finish with a short checklist so I can verify the result.", "");
    if (guide) {
      L.push("## Guide (from the project research; the only source you may use)", "", guide.trim());
    } else {
      L.push("## Guide", "",
        "No research-generated guide exists for this exact combination (status: Unknown).",
        "Do not assume this setup works like any other. Instead:",
        "- Tell me plainly that this combination is unverified.",
        "- Ask me to open the software's cue and loop settings on my operating system and read out what I see.",
        "- Help me record what we find as a list, marking anything unconfirmed as Unknown.",
        "- Do not run any change to my library until I confirm a backup exists.");
    }
    if (ref.manual || ref.page) {
      L.push("", "## Reference links");
      if (ref.manual) L.push("- " + (ref.manualLabel || "Manual") + ": " + ref.manual);
      if (ref.page) L.push("- Product page: " + ref.page);
    }
    return L.join("\n") + "\n";
  }

  function mount(app, r, info) {
    if (!info || (info.status !== "Y" && info.status !== "P")) { const n = document.createElement("div"); n.className = "step"; n.innerHTML = '<h2>No prompt for this combination</h2><p class="note">This combination is not confirmed in the researched data, so no prompt is generated.</p>'; app.appendChild(n); return; }
    const sel = Object.assign({}, r, { status: info && info.status, note: info && info.note, src: info && info.src });
    const ref = ((root.PROMPT_BUNDLE || {}).hardware || {})[sel.hardware] || {};
    const name = ref.name || sel.hardware;
    const box = document.createElement("div");
    box.className = "step";
    box.innerHTML = `<h2>Confirm your hardware</h2>${ref.img ? `<img alt="${esc(name)}" src="${esc(ref.img)}" style="max-width:260px;max-height:180px;background:#fff;border-radius:8px;padding:6px" onerror="this.style.display='none'">` : ""}<p>Is this your controller: <strong>${esc(name)}</strong>?${ref.page ? ` <a href="${esc(ref.page)}" target="_blank" rel="noopener">product page</a>` : ""}</p><div class="nav"><button id="pg-no">No, start over</button><button class="go" id="pg-yes">Yes, generate prompt</button></div><div id="pg-out"></div>`;
    app.appendChild(box);
    box.querySelector("#pg-no").onclick = () => { const b = document.getElementById("restart"); if (b) b.click(); };
    box.querySelector("#pg-yes").onclick = () => {
      const text = build(sel);
      const out = box.querySelector("#pg-out");
      out.innerHTML = `<h2>Your prompt</h2>${sel.status === "Y" ? "" : `<p class="note">Status is ${esc(STATUS[sel.status] || "Unknown")}: the prompt tells the AI not to guess.</p>`}<textarea readonly style="width:100%;min-height:280px;font:12px monospace"></textarea><div class="nav"><button id="pg-copy">Copy prompt</button><button class="go" id="pg-dl">Download .md</button></div><p class="note" id="pg-msg"></p>`;
      const ta = out.querySelector("textarea");
      ta.value = text;
      const done = () => { out.querySelector("#pg-msg").textContent = "Copied."; };
      out.querySelector("#pg-copy").onclick = () => {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => { ta.select(); document.execCommand("copy"); done(); });
        else { ta.select(); document.execCommand("copy"); done(); }
      };
      out.querySelector("#pg-dl").onclick = () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
        a.download = "prompt_" + slug([sel.software, sel.hardware, sel.system].join(" ")) + ".md";
        a.click();
      };
    };
  }

  const api = { build, mount };
  root.PromptGen = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
