// Undo a run: reads the first lines of a generated prompt (plus an optional RUN LOG) and builds an undo prompt.
// Desktop combos only (macOS, Windows). Everything runs in the browser: nothing is sent anywhere.
(function (root) {
  const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const field = (t, name) => { const m = t.match(new RegExp("^\\s*-\\s*" + name + ":\\s*(.+)$", "mi")); return m ? m[1].trim() : ""; };

  // Undo levels per app. L1 = in-app by hand from the RUN LOG. L2 = copy files back from the backup. L3 = whole library restore.
  const APPS = {
    "djay": {
      store: "djay keeps cues and loops in its own library database, not in the files. Its format is not published, so never script a change to it.",
      l1: "In djay, for each listed track, move each pad back to its 'before' number by hand, using the guide's reorder steps. Remove a cue the run added only after asking me.",
      l2: "",
      l3: "Quit djay. Rename the current djay library file (do not delete it). Copy the library from the backup's 'library' folder back into place, as the guide describes. This also undoes everything done in djay since the backup.",
      quit: "quit djay",
      sync: "If djay Cloud Sync (iCloud) is on (Mac App Store version), never play a track after an undo step without checking its pads again: sync can put the changed order back."
    },
    "Serato DJ": {
      store: "Serato keeps cues and loops inside the track files themselves.",
      quit: "quit Serato",
      l1: "In Serato, with \"Sort Cues and Loops Chronologically\" OFF, drag each pad back to its 'before' slot by hand.",
      l2: "Quit Serato. Copy only the listed files from the backup's test-folder copy back into the _Test folder, replacing the changed copies there. Open Serato, load each one and check its cues. Test ONE track first: this is unverified. Only if the cues do not match, and only after asking me, use Rescan ID3 Tags on those tracks only.",
      l3: "Restore a Serato library backup (Serato/Library/Backups) as the guide describes. Serato warns this overwrites recent changes.",
      sync: ""
    },
    "Rekordbox": {
      store: "rekordbox keeps cues and loops in its library database. Its format is not documented, so never script a change to it. [Sort Hot Cues by Time] cannot be undone in the app.",
      l1: "In rekordbox, set each listed track's hot cues back to the 'before' pads by hand, using the guide's steps.",
      l2: "Unverified, try on ONE _Test track first: in Preferences, set rekordbox xml to the backup's xml export, then drag only the listed tracks from rekordbox xml into Collection, and check whether their cues match the RUN LOG's 'before'.",
      l3: "Pause Cloud Library Sync, then File > Library > Restore Library from the backup's .zip. This also undoes everything done in rekordbox since the backup.",
      extra: "Also ask me to make a fresh File > Library > Backup Library .zip into that new folder.",
      sync: "Keep Cloud Library Sync paused until the undo is checked."
    },
    "Ableton Live": {
      store: "Ableton keeps clip and locator data in the Live Set (.als) and in .asd files next to the audio.",
      extra: "Also ask me to copy the Live Set's project folder into that new folder.",
      l1: "If the Set is still open and unsaved, use Edit > Undo. Otherwise move each listed clip or locator back by hand from the RUN LOG.",
      l2: "Close the Set. Copy the listed .asd files (and the .als, if the RUN LOG lists Set changes) back from the backup, replacing only those. Reopen and check.",
      l3: "Copy the whole project folder back from the backup (rename the current one first; do not delete it).",
      sync: ""
    }
  };

  const LIB = { "djay": { macOS: "$HOME/Music/djay", Windows: "$HOME\\Music\\djay" }, "Serato DJ": { macOS: "$HOME/Music/_Serato_", Windows: "$HOME\\Music\\_Serato_" } };

  function parse(text) {
    const t = String(text || "");
    const r = {
      version: (t.match(/Prompt version:\s*([\w-]+)/) || [])[1] || "",
      code: (t.match(/Combo code:\s*(\S+)\s*@\s*([\w-]+)/) || []).slice(1).join(" @") || "",
      software: field(t, "Software"), hardware: field(t, "Controller"), system: field(t, "Operating system"), ai: field(t, "AI"),
      backup: (t.match(/BACKUP:\s*([\w.-]*_preRun_[\w.-]+)/) || t.match(/Backup:\s*([\w.-]*_preRun_[\w.-]+)/) || [])[1] || "",
      log: (t.match(/^.*\|.*\|.*\|.*$/gm) || []).filter(l => !/Combo code:|^\s*\|?\s*-{3}/.test(l) && !/^\s*\|\s*(Level|App|Stage|Area)\b/i.test(l))
    };
    const problems = [];
    if (!/^Finally! MadasalorrAi/m.test(t)) problems.push("This doesn't start like a prompt from this site (first line \"Finally! MadasalorrAi,\").");
    if (!r.version) problems.push("No \"Prompt version\" line found.");
    if (!r.software || !r.hardware || !r.system) problems.push("The \"My setup\" lines (Software, Controller, Operating system) are missing: paste from the top down to the \"- Compatibility status\" line.");
    if (r.code && r.software && r.hardware && r.system) {
      const want = [slug(r.software), slug(r.hardware), slug(r.system)].join("/");
      if (r.code.split(" @")[0] !== want) problems.push("The combo code doesn't match the setup lines. The prompt may have been edited.");
    }
    if (r.system && !/^(macOS|Windows)$/.test(r.system)) problems.push("Undo for " + r.system + " is not built yet (desktop only for now).");
    r.ok = problems.length === 0;
    r.problems = problems;
    r.legacy = r.ok && !r.code;
    return r;
  }

  function build(p, opt) {
    opt = opt || {};
    const app = APPS[p.software] || null, win = p.system === "Windows", term = win ? "PowerShell" : "Terminal";
    const mode = opt.mode || "steps", dups = opt.dups || "ask";
    const L = [];
    L.push("Undo a run, MadasalorrAi", "", "Undo prompt for: " + (p.code || [slug(p.software), slug(p.hardware), slug(p.system)].join("/") + " (no combo code: older prompt)"),
      "Made from prompt version: " + (p.version || "unknown"), "",
      "Open a new chat and paste everything below the line.", "", "---", "",
      "You are guiding me through undoing an earlier cue and loop run. Only use what is in this prompt and what I paste into this chat. Never invent menu names, file paths, output or log lines.",
      "", "## My setup (from my original prompt)",
      "- Software: " + p.software, "- Controller: " + p.hardware, "- Operating system: " + p.system);
    if (p.backup) L.push("- Backup name: " + p.backup);
    L.push("- Run mode: " + (mode === "local" ? "a local AI app may read files I point it to, and must ask before anything that changes them" : mode === "mix" ? "a mix: I run each step, with a check-in after each stage" : "step by step: I do every step myself"),
      "- Duplicates choice: " + (dups === "all" ? "bring back all pads the RUN LOG lists as removed" : dups === "none" ? "keep removed pads removed" : "ask me for each batch"),
      "", "## Rules",
      "1. Ask me one question at a time and wait for my answer.",
      "2. Only touch tracks inside a folder whose own name ends in \"_Test\" exactly, and only tracks the RUN LOG lists. Never touch originals, other folders or other tracks.",
      "3. Never delete anything. Rename instead, and only after asking.",
      "4. Older data is the truth: if a track has changed since the run in a way the RUN LOG doesn't show, list it, skip it and ask me.",
      "5. If anything here says Unknown or unverified, say so plainly before that step.",
      "", "## Stage U0: Confirm",
      "1. Repeat my setup above and ask me to confirm it is the setup I used. If not, stop.",
      "", "## Stage U1: Safety check (BLOCKING)",
      "1. Ask me for the full path of my _Test folder and the backup folder (" + (p.backup || "<app>_preRun_<folder>_<date-time>") + ").",
      "2. Ask me to run this in " + term + " and paste the output, with the two paths filled in:", "",
      win ? "```powershell\n$T = \"<_Test folder path>\"; $B = \"<backup folder path>\"; 'TEST: ' + (Split-Path $T -Leaf); Get-ChildItem -LiteralPath $T -File | ForEach-Object { '- ' + $_.Name + ' ' + $_.Length }; 'BACKUP: ' + (Split-Path $B -Leaf); Get-ChildItem -LiteralPath $B -Recurse -File | Select-Object -First 40 | ForEach-Object { '- ' + $_.FullName.Substring($B.Length) + ' ' + $_.Length }\n```"
          : "```sh\nT=\"<_Test folder path>\"; B=\"<backup folder path>\"; echo \"TEST: $(basename \"$T\")\"; ls -l \"$T\"; echo \"BACKUP: $(basename \"$B\")\"; find \"$B\" -type f | head -40\n```",
      "",
      "3. PASS only if the test folder's own name ends in \"_Test\", the backup folder's name contains \"_preRun_\" and holds a copy of that test folder. Otherwise reply \"UNDO CHECK: FAIL\" with the reason and stop.",
      "", "## Stage U2: Make a 'now' backup",
      "1. Before any change, so this undo can itself be undone, ask me to " + (app && app.quit ? app.quit + ", then " : "") + "run this in " + term + " with the _Test folder path filled in, and paste the output:", "",
      win ? "```powershell\n$T = \"<_Test folder path>\"; $X = \"" + ((LIB[p.software] || {}).Windows || "") + "\"; $N = \"" + slug(p.software).split("-")[0] + "_preUndo_\" + (Split-Path $T -Leaf) + \"_\" + (Get-Date -Format yyyyMMdd-HHmm); $B = \"$HOME\\Desktop\\$N\"; if (Test-Path $B) { \"STOP: $B already exists\" } else { New-Item -ItemType Directory $B | Out-Null; Copy-Item -Recurse $T $B; if ($X -and (Test-Path $X)) { Copy-Item -Recurse $X \"$B\\library\" }; \"BACKUP: $N\"; \"FILES: \" + (Get-ChildItem -Recurse -File $B).Count }\n```"
          : "```sh\nT=\"<_Test folder path>\"; X=\"" + ((LIB[p.software] || {}).macOS || "") + "\"; N=\"" + slug(p.software).split("-")[0] + "_preUndo_$(basename \"$T\")_$(date +%Y%m%d-%H%M)\"; B=\"$HOME/Desktop/$N\"; if [ -e \"$B\" ]; then echo \"STOP: $B already exists\"; else mkdir \"$B\" && cp -Rp \"$T\" \"$B/\" && { [ -z \"$X\" ] || [ ! -d \"$X\" ] || cp -Rp \"$X\" \"$B/library\"; } && echo \"BACKUP: $N\" && echo \"FILES: $(find \"$B\" -type f | wc -l | tr -d ' ')\"; fi\n```",
      "", "2. Continue only after it prints a BACKUP line and FILES above 0." + (app && app.extra ? " " + app.extra : ""),
      "", "## Stage U3: Find the changed tracks",
      "1. Ask me to paste my RUN LOG (the <backup name>_RUNLOG.txt from the backup folder).",
      "2. If I have no RUN LOG, say an exact undo is not possible. Offer: (a) I tell you what changed and we reverse it by hand, or (b) a whole-library restore (Level 3, with its warning). Then stop until I choose.",
      "3. List only tracks with at least one change line. Group them into batches of 5 or fewer (a 3-track test folder is batch 1).",
      "", "## Stage U4: Review each batch (before any go)",
      "1. Show a table for the batch: track title | file | what changes back (pad now -> pad before, or cue to remove) | removed pads that would come back.",
      "2. Duplicates: " + (dups === "ask" ? "ask me whether pads the RUN LOG lists as removed should come back, for this batch." : dups === "all" ? "include every pad the RUN LOG lists as removed." : "leave pads the RUN LOG lists as removed as they are.") + " This site's prompts never remove pads, so normally there are none: say so if the log lists none.",
      "3. Then say: \"Nothing has been changed yet. To undo this batch, reply with: AUTHORISE_UNDO_" + slug(p.software).replace(/-/g, "_") + "_<folder>_<batch>\". Nothing else counts, including yes or go. One token covers one batch.");
    L.push("", "## Stage U5: Undo the batch (only after the exact token)");
    if (app) {
      L.push("How this app stores cues: " + app.store, "", "Offer these levels, safest first, and let me choose:",
        "- Level 1 (by hand, in the app): " + app.l1);
      if (app.l2) L.push("- Level 2 (copy files back from the backup): " + app.l2);
      L.push("- Level 3 (last resort, whole library): " + app.l3 + " Show this level in bold and say it is only for when Levels 1" + (app.l2 ? " and 2 fail." : " fails."));
      if (app.sync) L.push("", app.sync);
    } else {
      L.push("This app has no undo recipe yet (Unknown). Offer only: Level 1, by hand in the app from the RUN LOG, and say each step is unverified. If I want a whole-library restore, tell me to use the app's own restore steps from its manual, and warn me it undoes everything since that backup.");
    }
    L.push("1. Give me one step at a time and wait for my reply. " + (mode === "local" ? "You may read files I point you to, but ask before any command that changes a file." : "I run every step myself; never say you did something you can't see."),
      "2. Log each undone change as a new line in the RUN LOG, marked UNDO.",
      "", "## Stage U6: Check",
      "1. Ask me to load each undone track and read out its pads. PASS only if they match the RUN LOG's 'before' for every line.",
      "2. On a mismatch, or if a track won't load: stop, don't change that track again, and tell me the 'now' backup from Stage U2 is there if I want to restore it.",
      "3. Show the updated RUN LOG and tell me to save it next to the old one. Then move to the next batch, which needs its own token.",
      "", "## Now send your first reply", "Do Stage U0 now.");
    return L.join("\n") + "\n";
  }

  const api = { parse, build, APPS };
  root.UndoGen = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
