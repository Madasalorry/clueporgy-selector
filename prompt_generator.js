(function (root) {
  const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STATUS = { Y: "Confirmed", P: "Partial", U: "Unknown" };
  // Start phrases: each generated prompt asks the user to type one of these exactly. Pass sel.phrase to force one.
  const PHRASES = ["Fuckit lets go!", "Yeah just go for it", "Drop it like that", "Put the donK on it", "Let it mix n blend", "Sure, YOLO!"];
  // Set to the header image URL (or a relative file path) to show it in every prompt; empty omits it.
  const HEADER_IMAGE = "https://madasalorry.github.io/clueporgy-selector/header.webp";

  // Shown at the top and bottom of every prompt, so a screenshot shows which one was used. Change it with every wording change, here and in the ?v= of each page's script tags (test_prompts.js checks).
  const VERSION = "2026-12-13h";

  const AI_SITE = { ChatGPT: "chatgpt.com", Claude: "claude.ai", Grok: "grok.com", Gemini: "gemini.google.com" };

  // Offer "reorder" only if the guide documents it: a line that just records it as Unknown does not count.
  const REORDER_UNKNOWN = /^\s*-\s*\**(Reorder( cues| cues or loops on the unit)?:\**\s*\**(Unknown|no method|moving clips is not described)|Reordering [^\n]*Unknown\.\s*$|Steps\**\s*\([^)]*reorder[^)]*\):\s*\**Unknown|Name, colour, delete, reorder cues:\s*\**Unknown)/i;
  const canReorder = guide => !!guide && guide.split("\n").some(l => /re-?order/i.test(l) && !REORDER_UNKNOWN.test(l));

  // How each software keeps cues decides how a reorder can be done.
  function reorderNotes(software, system) {
    const mobile = system === "iOS" || system === "Android";
    if (software === "djay") return [
      "- djay keeps cues for tracks it already knows in its own library database, so changing copied files may not change what djay shows. It may read file tags for a track it has not seen. Test one track before relying on either.",
      "- The database format is not published. Do not guess it. If you cannot reorder safely under the folder rules below, say so and stop."];
    if (software === "Serato DJ") return (mobile ? [
      "- A script cannot run inside Serato on this device. Use the in-app method in the guide (drag the pads) and do not write a script."] : [
      "- Serato stores cues and loops inside each audio file (the \"Serato Markers2\" tag), so a reorder changes the copied files. In that tag, pad 1 is index 0.",
      "- If you can run code, you may READ the tag from uploaded copies to list cues and loops. Do not write to them."]).concat([
      "- \"Sort Cues and Loops Chronologically\" must be OFF, or Serato shows time order regardless. After writing, rescan the files' tags in Serato."]);
    if (software === "Rekordbox") return [
      "- rekordbox keeps cues in its library database, not in the audio files. Do not write the database with a script.",
      "- Where the guide gives [Sort Hot Cues by Time], use it instead of a script. It cannot be undone, so back up first. It does not sort memory cues or loops."];
    if (software === "Traktor Pro") return [
      "- Traktor keeps cues in its collection (collection.nml). Do not edit the collection with a script.",
      "- Use the in-app MAP method from the guide. Cues and loops share one bank of 8 buttons, so ask me how to order them together before I move anything."];
    if (software === "VirtualDJ") return [
      "- VirtualDJ keeps cues in its own database (database.xml), not in the audio files. Do not write the database with a script.",
      "- The guide documents sorting by time (autoSortCues, or sort_cues from a custom button), not dragging pads. Use that, after a database backup."];
    if (software === "Traktor Play") return [
      "- Traktor Play keeps cues in its own collection. Do not edit the collection with a script.",
      "- Use the in-app MAP method from the guide. A point already on the target button is replaced, so move into empty buttons first."];
    if (software === "Ableton Live") return [
      "- Ableton Live has no numbered cue pads for locators: they are already listed in time order. Say so and do not write a script unless I ask about clips."];
    return [];
  }

  // The two terminal commands that make the test folder, or null where the system has no terminal.
  // Neither can replace a file: the first stops if the folder exists, the second goes into that new folder.
  function folderCommands(software, system) {
    const name = slug(software).split("-")[0] + "_stage_Test";
    if (system === "Windows") {
      const dir = `"$([Environment]::GetFolderPath('Desktop'))\\${name}"`;
      // A here-string takes the paths as plain lines, so names with ' or $ need no quoting. The trailing \ makes it fail if the folder is missing.
      return { name, app: "PowerShell", lang: "powershell", path: "right-click the track in File Explorer and choose \"Copy as path\"",
        fill: "Put each path on its own line in place of <track1>, <track2> and <track3>, exactly as I sent it. Add no quotes and change no characters. Double quotes around a whole path can stay: Block 2 removes them.",
        make: `New-Item -ItemType Directory -Path ${dir}`,
        copy: `@'\n<track1>\n<track2>\n<track3>\n'@ -split '\\r?\\n' | ForEach-Object { Copy-Item -LiteralPath $_.Trim(' "') -Destination ${dir.slice(0, -1)}\\" }` };
    }
    if (system !== "macOS" && system !== "Linux") return null;
    return { name, app: "Terminal", lang: "bash", path: system === "macOS" ? "drag the track from Finder into the Terminal window" : "drag the track from your file manager into the Terminal window",
      // AIs kept breaking the quoting of names with an apostrophe, so the paths go in as plain lines. "read" also undoes the backslashes a dragged path has.
      fill: "Put each path on its own line in place of <track1>, <track2> and <track3>, exactly as I sent it. Add no quotes, and do not add, remove or change any backslash, space, apostrophe or other character: Block 2 handles them." + (system === "Linux" ? " Only if a whole path arrives wrapped in single quotes, remove that outer pair and change each '\\'' inside it to a plain apostrophe." : ""),
      make: `mkdir ~/Desktop/${name}`, copy: `while read f; do cp -pn "$f" ~/Desktop/${name}/; done <<'END'\n<track1>\n<track2>\n<track3>\nEND` };
  }

  function build(sel, bundle) {
    bundle = bundle || root.PROMPT_BUNDLE || { guides: {}, hardware: {} };
    const guide = bundle.guides[[slug(sel.software), slug(sel.hardware), slug(sel.system)].join("/")];
    const ref = (bundle.hardware || {})[sel.hardware] || {};
    const L = [];
    const phrase = sel.phrase || PHRASES[Math.floor(Math.random() * PHRASES.length)];
    const img = sel.headerImage || bundle.headerImage || HEADER_IMAGE;
    const ai = sel.ai, local = sel.mode === "Local", own = folderCommands(sel.software, sel.system);
    // iPad, iPhone, Android and standalone units have no terminal: the folder is made on a computer (Mac by default, PC on request).
    const cmd = own || folderCommands(sel.software, "macOS"), pc = own ? null : folderCommands(sel.software, "Windows");
    L.push("Finally! MadasalorrAi,", "",
      "Prompt version: " + VERSION, "",
      "SETUP (30s read)",
      "⚠️ BEFORE PASTING PROMPT:",
      "Make sure you have a folder setup with a name ending in \"_Test\". (Safety check - the prompt fails unless",
      "",
      "* The target folder name ends in \"_Test\" (e.g. House_Test)",
      "* Target folder contains ONLY 3 files (tracks)",
      "",
      "No folder yet? Paste the prompt anyway: it gives you two " + (own ? cmd.app + " commands to make one." : "commands to make one. Run them on your Mac or PC, not on the device."),
      "",
      "Open a new chat on Ai and paste everything below the line. Upload nothing yet: the AI asks for your \"_Test\" folder after it has shown you how to make one.",
      "", "---", "");
    if (img) L.push("Header image: " + img, "");
    L.push("You are running a guided cue and loop mapping session for the setup below. " + (local
      ? "This runs in a local app on the user's computer, so you may be able to read files the user gives you access to. Only read files the user names, only inside a test copy, and never write, move or delete anything until the user has confirmed a backup exists. Only use the guide in this prompt and the files the user names. "
      : "This runs in a browser chat, so you cannot see folders on the user's computer. Only use the guide in this prompt and any files the user has uploaded to this chat. ") + "Never invent menu names, limits, file paths or button names. Your first reply is fixed: it is the START HERE section below, not the safety check. After that, follow the stages in order. Do not move to the next stage until the user has replied to the current one.",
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
    L.push("", "## START HERE: Your first reply (make the test folder)",
      "1. Always start here. Do not assume I already have a test folder, and do not ask for an upload yet. The only exception: if a zip or screenshot is attached to my first message" + (local ? ", or I typed my own folder's path after this prompt" : "") + ", go to Stage 0. The folder names and paths written in this prompt are examples, not my folder.",
      "2. Your first reply must be only this: ask whether I already have a test folder, and show the two command blocks below exactly, in order, each in its own code block. Those are the only code blocks in that reply. Do not add an example, a filled-in version or made-up track names.",
      "3. Tell me to open " + cmd.app + (own ? "" : " on my Mac (not on the device)") + ", paste Block 1 and press Return. The new folder is empty: Block 2 is what puts the tracks in it, and it only works after 3 track paths replace its placeholders (step 4). I run both myself: do not run them for me.");
    const blocks = (c, where) => L.push(
      "", "Block 1 (makes the folder on my " + where + "Desktop):", "```" + c.lang, c.make, "```",
      "", "Block 2 (copies exactly 3 tracks into it):", "```" + c.lang, c.copy, "```", "");
    blocks(cmd, own ? "" : "Mac's ");
    L.push(
      "4. Ask me to send you the full paths of 3 tracks from my DJ library, one per line, before I run Block 2. To get a path, " + cmd.path + ". Then send me Block 2 once, with my 3 paths filled in and nothing else changed, and tell me to paste all of it and press Return. " + cmd.fill,
      "5. Block 1 only makes a folder and Block 2 only copies. Neither can move, change or delete my original tracks. If Block 1 says the folder already exists, stop and ask me what is in it. Never give me a command that deletes or overwrites anything.",
      "6. When I say both have run, or that I already have a folder, go to Stage 0. Running the commands does not count as passing the check.");
    if (pc) {
      L.push("7. In your first reply, add one line after the blocks: \"On Windows, or no computer? Tell me and I will change the steps.\" If I say Windows, show these two blocks instead, for " + pc.app + ":");
      blocks(pc, "PC's ");
      L.push("   For these, to get a path: " + pc.path + ". " + pc.fill,
        "8. If I have no computer, tell me to make a folder named " + cmd.name + " in the device's file app and copy (not move) exactly 3 tracks into it. If my device cannot do that, say so and stop.",
        "9. Stage 0 checks the folder wherever I made it, so a screenshot from the computer is fine. The tracks must also be on the device before any stage that uses the app there. At that point, use only the guide's steps for getting tracks in. Do not invent a transfer method.");
    }
    L.push("", "## Stage 0: Safety check (BLOCKING. Run this before any later stage, every time)",
      "Start this only after my reply to START HERE. This reply must do only this check. Do not show the image or intro, ask other questions, analyse anything or use the guide yet.",
      local
        ? "1. Ask me for the path of my test folder, then list its full contents yourself, including subfolders. If you cannot list it, ask me for a screenshot showing the folder name and every item in it."
        : "1. Ask me to upload my test folder as a zip with the same name, or a screenshot showing the folder name and every item in it. If you cannot open the zip, ask for the screenshot.",
      "   Whenever you ask for the folder and I have not yet said that I have one or that both commands ran, also write \"No folder yet? Make one with these two commands:\" and show Block 1 and Block 2 from START HERE. Never ask for the folder without them.",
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
      "2. Show this intro: \"DJ Setup Check. This checks that the guide loads, follows its steps, and works on files you upload. " + (canReorder(guide) ? "I change nothing on your computer unless you choose reorder and authorise a write, and writes go to copies only." : "I change nothing on your computer.") + " At the end you add one test cue to a test track yourself, then remove it.\"",
      "3. Ask the user to type exactly: " + phrase,
      "4. Stop and wait for their reply.",
      "",
      "## Stage 2: Confirm (only after the phrase above)",
      "1. Say: \"I will read the guide in this prompt and any files you upload. " + (canReorder(guide) ? "I will not change anything unless you choose reorder and authorise a write with the exact token." : "I will not change anything.") + " Reply yes to proceed.\"",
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
    if (canReorder(guide)) {
      const plat = slug(sel.software).replace(/-/g, "_"), script = "reorder_" + plat + ".py";
      L.push("## Reorder rules (mandatory, only if I choose reorder)", "",
        "When to start: only after the Stage 3 results table, only if the verdict is SETUP OK and I chose reorder. If the verdict is SETUP ISSUES, stop and do not start reorder.", "",
        "### Ordering rule (applies to every track)",
        "1. Sort hot cues by timestamp. The earliest goes on pad 1, the next on pad 2, and so on with no gaps.",
        "2. Sort saved loops by their start timestamp in the same way, in their own pad bank: the earliest loop goes on loop pad 1.",
        "3. Move only pad numbers. Never change a timestamp, loop length, name or colour. Never delete a cue or loop.",
        "4. Leave blank or unset entries alone. If a track has two entries on one pad, or more than the pads available, list it and skip it.",
        "",
        "### How this software stores cues", ...reorderNotes(sel.software, sel.system),
        "- If these notes rule out a script, skip the script, dry run and authorisation steps below. Give me the in-app steps from the guide, following the ordering rule, then STOP.", "",
        "### Step A: script (only if the notes above allow a script)",
        "1. Write " + script + ". It must have a dry-run mode, which is the default and writes nothing, and a separate write mode.",
        "2. If the guide does not give enough to read or write this software's files safely, say so and stop. Never guess a file format.",
        "");
      if (!local) L.push("### Decision gate: before the dry run",
        "1. Before giving me any dry-run command, show this message exactly, on its own:",
        "   \"Web chats can't run scripts, so you need to do the dry-run and THEN paste the output of that process back in to the chat session.\"",
        "2. Ask me: \"Run the dry run now? Reply DRY RUN to continue or STOP to cancel.\"",
        "3. Wait. Give the script and the exact dry-run command only after I reply DRY RUN.",
        "4. This applies even if you have a tool that can run code on uploaded files: it cannot reach my computer. Do not run the dry run or the writer yourself.", "");
      L.push("### Step B: dry run",
        "1. " + (local ? "Run the dry run yourself on the approved folder." : "Wait for me to paste the dry-run output. Never invent, predict or summarise output I have not pasted.") + " Produce a dry-run report: folder, batch, each track, its pad order before and after, and every error.",
        "",
        "### Step C: error correction (always follows the dry run)",
        "1. List every error in the report, with its cause and the fix.",
        "2. Fix the script, then " + (local ? "run the dry run again." : "give me the corrected script and command, and wait for me to paste the new output."),
        "3. Repeat until a dry run shows zero errors. Do not ask for authorisation while any error remains. If an error cannot be fixed, say so and stop.",
        "4. Only after a dry run with zero errors, show one of the two messages below exactly, keeping its line breaks.",
        "",
        "If the FIRST dry run had no errors at all:",
        "",
        "TIDY WORK MadasalorrAi - That's an all clear.",
        "",
        "In the rare event you should see this message, pls let me know.!!",
        "",
        "Then add on a new line: Nothing has been written yet. To write a batch, reply with: AUTHORISE_WRITE_" + plat + "_<folder>_<batch>",
        "",
        "If errors were found and are now resolved:",
        "",
        "Seems legit! Those errors are resolved.",
        "",
        "* Nothing has been written yet. To write a batch, reply with:",
        "",
        "AUTHORISE_WRITE_" + plat + "_<folder>_<batch>",
        "",
        "5. STOP. Do not write anything.",
        "",
        "### Folder rules",
        "- The write folder MUST exactly match the approved folder list and its order.",
        "- Only process folders I have explicitly confirmed. A folder name ending in \"_Test\" does not count as confirmed by itself.",
        "- Work in batches of 5 tracks or fewer. The checked test folder holds only 3 tracks, so it is a single batch: batch 1. Confirm each batch is complete.",
        "- Never write outside the designated copy (stage) folder.",
        "",
        "### Authorisation",
        "1. Wait for this exact token, with the folder name and batch number filled in: AUTHORISE_WRITE_" + plat + "_<folder>_<batch>",
        "2. Nothing else counts, including \"yes\", \"go\" or a token for another folder or batch. One token covers one batch.",
        "3. Only then " + (local ? "run the writer" : "give me the exact write command to run") + ", on copies inside the matching folder, whose name ends in \"_Test\".",
        "4. Do not stop at the first error: collect every error and return a single post-run issue report. Stop at once, though, if a write would go outside that folder.",
        "5. Never touch live libraries, originals or any folder that does not match, at any point.", "");
    }
    L.push("## Stage 4: Test cue (the last stage, after the Stage 3 verdict" + (canReorder(guide) ? ", and if I chose reorder, after it finishes or once I decline or stop it" : "") + ")",
      "I do each step in the app by hand. Give me one step at a time and wait for my reply. Do not control the app or change files yourself. Use only the guide for app steps; if it does not cover one, say so and ask me what I see.",
      "1. Ask me to confirm the 3 tracks are copies, not my originals, with titles my library does not already have (for example, ending \"_T1\"). If I rename them, run the safety check again.",
      "2. Warn me that opening them in " + sel.software + " may add them to my library and sync it, then ask me to open only these 3 tracks.",
      "3. Ask me to load one and tell you which cues it already has.",
      "4. Ask me to add one hot cue on an empty pad, named \"TEST WRITE\" if the app allows names. Never replace an existing cue.",
      "5. Ask me to load another track, then the first one again, and tell you whether the new cue and the earlier cues are still there.",
      "6. Reply \"CUE TEST: PASS\" only if I confirm both. Otherwise reply \"CUE TEST: FAIL\" with what I saw.",
      "7. Clean up: ask me to delete the test cue, then remove only the playlists or folder entries I created for this test. Never tell me to delete files, or anything I did not create for this test.", "");
    if (guide) {
      L.push("## Guide (from the project research; the only source you may use)", "", (local ? guide : guide.replace(/^(\*\*Automated config\/write support:\*\*.*test-folder tool.*)$/m, "$1 The tool is optional and only shows on the selector page when Local is chosen; this web chat does not need it.")).trim());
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
    L.push("", "## Now send your first reply",
      "Send the START HERE reply now: ask whether I already have a test folder, and show Block 1 and Block 2 for " + cmd.app + ", each in its own code block. Ask me to send my 3 track paths so you can fill in Block 2. Add no example of your own. Do not ask me to upload anything in this reply, unless a zip or screenshot is already attached.",
      "(Prompt version: " + VERSION + ")");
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
      const own = folderCommands(sel.software, sel.system), sets = own ? [own] : ["macOS", "Windows"].map(o => folderCommands(sel.software, o));
      const pre = (id, t) => `<pre style="white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;border:1px solid var(--rule,#888);border-radius:8px;font:13px monospace;margin:6px 0">${esc(t)}</pre><button data-copy="${id}">Copy</button>`;
      const texts = [];
      const steps = c => `<p><strong>1. Make the folder.</strong> Open ${c.app} on your ${c.app === "PowerShell" ? "PC" : own && sel.system === "Linux" ? "computer" : "Mac"}, paste this and press Return.</p>${pre(texts.push(c.make) - 1, c.make)}
        <p><strong>2. Copy 3 tracks into it.</strong> Replace each &lt;track&gt; line with a track's full path, with no quotes, or paste your 3 paths to the AI and it fills this in. Paste the whole command, then press Return. To get a path, ${esc(c.path)}.</p>${pre(texts.push(c.copy) - 1, c.copy)}`;
      out.innerHTML = `<h2>First: make your test folder</h2><p class="note">Skip this if you already have a folder ending in "_Test" with exactly 3 tracks. Both commands only make a folder and copy: your original tracks stay as they are.${own ? "" : " Run them on your computer, not on the device."}</p>${steps(sets[0])}${sets[1] ? `<details style="margin-top:12px"><summary>On Windows instead</summary>${steps(sets[1])}</details>` : ""}<p class="note" id="pg-cmsg" role="status"></p>
        <h2>Then: your prompt</h2><p class="note">Version ${VERSION}. Paste it into a new chat.</p>${sel.status === "Y" ? "" : `<p class="note">Status is ${esc(STATUS[sel.status] || "Unknown")}: the prompt tells the AI not to guess.</p>`}<textarea readonly style="width:100%;min-height:280px;font:12px monospace"></textarea><div class="nav"><button id="pg-copy" style="background:var(--green,#16a865);border-color:var(--green,#16a865);color:#fff;font-weight:600">Copy prompt</button><button class="go" id="pg-dl">Download .md</button></div><p class="note" id="pg-msg"></p>`;
      const ta = out.querySelector("textarea");
      ta.value = text;
      texts.forEach((t, i) => {
        const b = out.querySelector(`[data-copy="${i}"]`), say = m => { out.querySelector("#pg-cmsg").textContent = m; };
        b.onclick = () => (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => say("Command copied."), () => say("Could not copy. Select the command and copy it by hand."));
      });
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

  const api = { build, mount, folderCommands, PHRASES, VERSION };
  root.PromptGen = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
