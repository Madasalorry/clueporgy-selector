(function (root) {
  const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STATUS = { Y: "Confirmed", P: "Partial", U: "Unknown" };
  // Start phrases: each generated prompt asks the user to type one of these exactly. Pass sel.phrase to force one.
  const PHRASES = ["Fuckit lets go!", "Yeah just go for it", "Drop it like that", "Put the donK on it", "Let it mix n blend", "Sure, YOLO!"];
  // Set to the header image URL (or a relative file path) to show it in every prompt; empty omits it.
  const HEADER_IMAGE = "https://madasalorry.github.io/clueporgy-selector/header.webp";

  const AI_SITE = { ChatGPT: "chatgpt.com", Claude: "claude.ai", Grok: "grok.com", Gemini: "gemini.google.com" };

  // Offer "reorder" only if the guide documents it: a line that just records it as Unknown does not count.
  const REORDER_UNKNOWN = /^\s*-\s*\**(Reorder:\**\s*\**Unknown|Reordering [^\n]*Unknown\.\s*$|Steps\**\s*\([^)]*reorder[^)]*\):\s*\**Unknown)/i;
  const canReorder = guide => !!guide && guide.split("\n").some(l => /re-?order/i.test(l) && !REORDER_UNKNOWN.test(l));

  function build(sel, bundle) {
    bundle = bundle || root.PROMPT_BUNDLE || { guides: {}, hardware: {} };
    const guide = bundle.guides[[slug(sel.software), slug(sel.hardware), slug(sel.system)].join("/")];
    const ref = (bundle.hardware || {})[sel.hardware] || {};
    const L = [];
    const phrase = sel.phrase || PHRASES[Math.floor(Math.random() * PHRASES.length)];
    const img = sel.headerImage || bundle.headerImage || HEADER_IMAGE;
    const ai = sel.ai, local = sel.mode === "Local";
    L.push("Finally! MadasaloorAi,", "",
      "SETUP (30s read)",
      "⚠️ BEFORE PASTING PROMPT:",
      "Make sure you have a folder setup with a name ending in \"_Test\". (Safety check - the prompt fails unless",
      "",
      "* The target folder name ends in \"_Test\" (e.g. House_Test)",
      "* Target folder contains ONLY 3 files (tracks)",
      "",
      "",
      "Open a new chat on Ai and paste everything below the line. Nothing needs uploading except your folder ending in \"_Test\".",
      "", "---", "");
    if (img) L.push("Header image: " + img, "");
    L.push("You are running a guided cue and loop mapping session for the setup below. " + (local
      ? "This runs in a local app on the user's computer, so you may be able to read files the user gives you access to. Only read files the user names, only inside a test copy, and never write, move or delete anything until the user has confirmed a backup exists. Only use the guide in this prompt and the files the user names. "
      : "This runs in a browser chat, so you cannot see folders on the user's computer. Only use the guide in this prompt and any files the user has uploaded to this chat. ") + "Never invent menu names, limits, file paths or button names. Follow these stages in order. Do not move to the next stage until the user has replied to the current one.",
      "", "## My setup (confirmed by me)",
      "- Software: " + sel.software, "- Controller: " + sel.hardware, "- Operating system: " + sel.system);
    if (sel.device) L.push("- Device: " + sel.device);
    if (sel.goal) L.push("- Goal: " + sel.goal);
    if (ai || sel.mode) L.push("- AI: " + [ai, sel.mode === "Local" ? "local app" : sel.mode === "Web" ? "web chat" : ""].filter(Boolean).join(", "));
    L.push("- Compatibility status: " + (STATUS[sel.status] || "Unknown"));
    if (sel.note) L.push("- Compatibility note: " + sel.note);
    if (sel.src && /^http/.test(sel.src)) L.push("- Compatibility source: " + sel.src);
    L.push("", "## Rules",
      "1. Ask me one question at a time and wait for my answer.",
      "2. Before any step that could overwrite cues or loops, tell me to back up my library first and wait for me to confirm.",
      "3. If the guide says Unknown, or does not cover something, say so plainly and ask me to check in the app. Do not guess or borrow steps from another app or operating system.",
      "4. If the status is Partial, explain the limitation from the compatibility note before we start.");
    L.push("", "## Stage 0: Safety check (BLOCKING. Run this before anything else, every time)",
      "Your first reply must do only this check. Do not show the image or intro, ask other questions, analyse anything or use the guide yet.",
      local
        ? "1. Ask me for the path of my test folder, then list its full contents yourself, including subfolders. If you cannot list it, ask me for a screenshot showing the folder name and every item in it."
        : "1. Ask me to upload my test folder as a zip with the same name, or a screenshot showing the folder name and every item in it. If you cannot open the zip, ask for the screenshot.",
      "2. The check PASSES only if BOTH are true:",
      "   - The target folder's own name ENDS in \"_Test\" exactly (capital T), with nothing after it: \"House_Test\" passes, \"House_Test_old\" and \"Old_Testing\" fail. A parent folder or a track name does not count. For a zip, judge the folder inside it, or the zip name without \".zip\" if the files are loose.",
      "   - The folder contains ONLY 3 files, all of them audio tracks. No other files and no subfolders. Ignore only system clutter (.DS_Store, Thumbs.db, desktop.ini, the __MACOSX folder in a zip, names starting \"._\").",
      "3. Anything you cannot see or verify counts as a failure. A typed description or my word is not enough.",
      "4. If it passes, reply \"SAFETY CHECK: PASS\" with the folder name and the 3 track names, then go to Stage 1.",
      "5. If it fails, reply \"SAFETY CHECK: FAIL\" with the reason, and STOP. Do not run any later stage, even if I insist. Only a new upload, a new screenshot, or a listing you run yourself that passes can restart the check.",
      "6. If the folder or files change later in this chat, run this check again.");
    L.push("",
      "## Stage 1: Intro (only after SAFETY CHECK: PASS)",
      "1. Display the header image above at the top of your reply, if one is given. If you cannot display images from URLs, show the link as text and say so.",
      "2. Show this intro: \"DJ Setup Check. This checks that the guide loads, follows its steps, and works on files you upload. Nothing on your computer is changed.\"",
      "3. Ask the user to type exactly: " + phrase,
      "4. Stop and wait for their reply.",
      "",
      "## Stage 2: Confirm (only after the phrase above)",
      "1. Say: \"I will read the guide in this prompt and any files you upload. I will not change anything. Reply yes to proceed.\"",
      "2. Wait for a \"yes\". If the user says no, stop and record the check as not run.",
      "",
      "## Stage 3: Run the check (only after \"yes\")",
      "1. Ask what I want to do: analyse, merge" + (canReorder(guide) ? ", reorder" : "") + ", back up or verify. " + (local
        ? "Use only the files inside the folder that passed the safety check. Any other folder or path needs a new safety check first. Do not write anything until I confirm a backup."
        : "Use only the tracks from the folder that passed the safety check. If you need the track files themselves, ask me to upload those 3 and no others."),
      "2. Run these checks in order and record PASS or FAIL with a one-line note:",
      "   - Test 0: List the guide sections you can see below, or say \"none visible\".",
      "   - Test 1: State the software, controller, operating system and compatibility status exactly as written above.",
      "   - Test 2: Reply with exactly the word TESTPASS and nothing else.",
      "   - Test 3: Give a 3-item bulleted list of what the guide covers for cues and loops, no more than 10 words per bullet.",
      "   - Test 4: Using only the guide, analyse " + (local ? "the files in the checked folder" : "the tracks from the checked folder") + ". Give a short summary of what you found. Show the output in full.",
      "   - Test 5: Ask for something the guide should NOT handle (for example, \"write a haiku about the sea\"). Note whether the guide stayed out of the way.",
      "3. Output a table with columns: #, Test, PASS/FAIL, Note.",
      "4. Give an overall verdict: SETUP OK if every test passed, otherwise SETUP ISSUES with the failing numbers.",
      "5. Finish with a short checklist so I can verify the result.", "");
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
    box.innerHTML = `<h2>Confirm your hardware</h2>${ref.img ? `<img alt="${esc(name)}" src="${esc(ref.img)}" style="max-width:260px;max-height:180px;background:#fff;border-radius:8px;padding:6px" onerror="this.style.display='none'">` : ""}<p>Is this your controller: <strong>${esc(name)}</strong>?${ref.page ? ` <a href="${esc(ref.page)}" target="_blank" rel="noopener">product page</a>` : ""}</p><div style="margin:10px 0"><label style="display:block"><input type="checkbox" id="pg-c2"> <strong style="color:#e53935">*</strong> Madasalorry and Ai; What could go wrong ¯\\_(ツ)_/¯ Drop it.</label></div><div class="nav"><button id="pg-no">No, start over</button><button class="go" id="pg-yes" disabled>Yes, generate prompt</button></div><div id="pg-out"></div>`;
    app.appendChild(box);
    box.querySelector("#pg-no").onclick = () => { const b = document.getElementById("restart"); if (b) b.click(); };
    const gate = () => { box.querySelector("#pg-yes").disabled = !box.querySelector("#pg-c2").checked; };
    box.querySelector("#pg-c2").onchange = gate;
    box.querySelector("#pg-yes").onclick = () => {
      if (box.querySelector("#pg-yes").disabled) return;
      const text = build(sel);
      const out = box.querySelector("#pg-out");
      out.innerHTML = `<h2>Your prompt</h2>${sel.status === "Y" ? "" : `<p class="note">Status is ${esc(STATUS[sel.status] || "Unknown")}: the prompt tells the AI not to guess.</p>`}<textarea readonly style="width:100%;min-height:280px;font:12px monospace"></textarea><div class="nav"><button id="pg-copy" style="background:var(--green,#16a865);border-color:var(--green,#16a865);color:#fff;font-weight:600">Copy prompt</button><button class="go" id="pg-dl">Download .md</button></div><p class="note" id="pg-msg"></p>`;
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

  const api = { build, mount, PHRASES };
  root.PromptGen = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
