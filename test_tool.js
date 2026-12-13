// Test-folder tool: checks a "_Test" folder, backs it up and adds one "TEST WRITE" cue to each track.
// Runs entirely in the browser; nothing is uploaded. djay, Serato DJ, Mixxx and VirtualDJ: Serato Markers2 file tag.
// Rekordbox and Engine DJ: a rekordbox XML import file. Traktor Pro and Traktor Play: an NML import file.
(function (root) {
  const CALLOUT = "This step will only work in desktop Chrome or Edge, not Safari, mobiles or tablets";
  // Software that reads the cue from the file tag, with the file types each one reads.
  const TAG = { "djay": /\.(mp3|m4a|mp4)$/i, "Serato DJ": /\.(mp3|m4a|mp4)$/i, "Mixxx": /\.(mp3|m4a|mp4)$/i, "VirtualDJ": /\.mp3$/i };
  // Software that takes the cue from an import file; the tracks themselves are not changed.
  const IMPORT = { "Rekordbox": "xml", "Engine DJ": "xml", "Traktor Play": "nml", "Traktor Pro": "nml" };
  const TAG_NOTE = {
    "djay": "Tested with djay on a Mac. Use copies with titles your library does not already have, or djay may show its own stored cues.",
    "Serato DJ": "Not yet tested in Serato.",
    "Mixxx": "Not yet tested in Mixxx. Add the tracks as new files, or reimport their metadata.",
    "VirtualDJ": "Not yet tested in VirtualDJ. mp3 only. Add the tracks as new files."
  };
  const STEPS = {
    "Rekordbox": ["Preferences > View > Layout: turn on rekordbox xml.", "Preferences > Advanced > Database: set the imported library to the downloaded file.", "In the rekordbox xml tree, open All Tracks, select the 3 tracks, right-click > Import To Collection."],
    "Engine DJ": ["Turn on Rekordbox integration.", "Import > Rekordbox > Select XML, choose the downloaded file and include Hot Cues.", "Import, then analyze the tracks."],
    "Traktor Play": ["Import the downloaded .nml file as a playlist.", "Load each track and check its cues."],
    "Traktor Pro": ["Right-click Track Collection > Save Collection, and keep a copy of collection.nml.", "Right-click Playlists > Import Playlist, choose the downloaded .nml file.", "Load each track and check its cues."]
  };
  // What the tool can do for one software and OS: "tag", "import", "transfer" (write on a computer, then copy) or null.
  function route(software, os) {
    if (os === "iOS") return software === "djay" ? "transfer" : null;
    if (os === "Android" || (os === "Standalone" && software !== "Engine DJ")) return null;
    return TAG[software] ? "tag" : IMPORT[software] ? "import" : null;
  }
  // The write-support line in each guide (used by complete_guides.js and test_guides.js).
  function support(software, os) {
    const r = route(software, os), manual = "Otherwise follow the manual steps below.";
    if (!r) return "None for this setup. Follow the manual steps below.";
    if (r === "transfer") return `Test cue only: write it on a computer with the test-folder tool, then copy the tracks to the device (not tested on a device). ${manual}`;
    if (r === "tag") return `Test cue only (test-folder tool, desktop Chrome or Edge${software === "VirtualDJ" ? ", MP3 files" : ""}). ${manual}`;
    return `Test cue only, by importing an ${IMPORT[software].toUpperCase()} file (test-folder tool${os === "Standalone" ? ", on a computer" : ""}). ${manual}`;
  }
  const CUE_NAME = "TEST WRITE", CUE_MS = 10000, MARK = "Serato Markers2\0";
  const CLUTTER = n => n === ".DS_Store" || n === "Thumbs.db" || n === "desktop.ini" || n.startsWith("._");
  const AUDIO = /\.(mp3|m4a|mp4|wav|aiff?|flac)$/i;

  const bytes = s => Uint8Array.from(s, c => c.charCodeAt(0));
  const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
  const find = (h, needle, from) => { const n = bytes(needle); outer: for (let i = from || 0; i <= h.length - n.length; i++) { for (let j = 0; j < n.length; j++) if (h[i + j] !== n[j]) continue outer; return i; } return -1; };
  const u32 = (b, i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
  const be32 = n => new Uint8Array([n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
  const syncsafe = n => new Uint8Array([(n >>> 21) & 127, (n >>> 14) & 127, (n >>> 7) & 127, n & 127]);
  const unsync = (b, i) => (b[i] << 21) | (b[i + 1] << 14) | (b[i + 2] << 7) | b[i + 3];

  function unb64(b) {
    let s = ""; for (const c of b) { const ch = String.fromCharCode(c); if (/[A-Za-z0-9+/]/.test(ch)) s += ch; }
    if (s.length % 4 === 1) s = s.slice(0, -1);
    return bytes(atob(s + "=".repeat((4 - s.length % 4) % 4)));
  }
  function b64(b) {
    let s = ""; for (const c of b) s += String.fromCharCode(c);
    return bytes(btoa(s).replace(/=+$/, "").replace(/(.{72})(?=.)/g, "$1\n"));
  }
  const upToNul = b => { const i = b.indexOf(0); return i < 0 ? b : b.subarray(0, i); };
  // Pad with nulls to size; only nulls may be trimmed.
  function fit(b, size) {
    if (b.length > size) { if (b.subarray(size).some(x => x)) throw new Error("no room in the existing cue tag"); return b.slice(0, size); }
    const o = new Uint8Array(size); o.set(b); return o;
  }

  // inner = 01 01, then entries of name\0 + uint32 length + data, then a terminating \0.
  function entries(inner) {
    const list = []; let i = 2;
    while (i < inner.length && inner[i] !== 0) {
      const j = inner.indexOf(0, i), name = String.fromCharCode(...inner.subarray(i, j)), n = u32(inner, j + 1);
      list.push({ name, data: inner.subarray(j + 5, j + 5 + n) }); i = j + 5 + n;
    }
    return { list, end: i };
  }
  const cueName = e => new TextDecoder().decode(upToNul(e.data.subarray(12)));
  const hasTestCue = inner => entries(inner).list.some(e => e.name === "CUE" && cueName(e) === CUE_NAME);
  function addCue(inner) {
    const { list, end } = entries(inner);
    if (hasTestCue(inner)) throw new Error("already has a TEST WRITE cue");
    const used = new Set(list.filter(e => e.name === "CUE").map(e => e.data[1]));
    const pad = [7, 6, 5, 4, 3, 2, 1, 0].find(p => !used.has(p));
    if (pad === undefined) throw new Error("all 8 cue pads are in use");
    const data = cat(new Uint8Array([0, pad]), be32(CUE_MS), new Uint8Array([0, 0xCC, 0, 0, 0, 0]), bytes(CUE_NAME + "\0"));
    return { pad: pad + 1, inner: cat(inner.subarray(0, end), bytes("CUE\0"), be32(data.length), data, inner.length > end ? inner.subarray(end) : new Uint8Array(1)) };
  }

  // --- MP3: ID3v2.3/2.4 GEOB frame. The tag may grow; the audio after it is untouched.
  function mp3Frames(raw) {
    if (find(raw.subarray(0, 3), "ID3") !== 0) {
      if (!(raw[0] === 0xFF && (raw[1] & 0xE0) === 0xE0)) throw new Error("not a recognised mp3");
      return { ver: 3, frames: [], audio: raw };
    }
    const ver = raw[3];
    if ((ver !== 3 && ver !== 4) || (raw[5] & 0xD0)) throw new Error("this mp3 tag type is not supported");
    const total = 10 + unsync(raw, 6), frames = []; let i = 10;
    while (i + 10 <= total && raw[i] !== 0) {
      const n = ver === 3 ? u32(raw, i + 4) : unsync(raw, i + 4);
      if (i + 10 + n > total) throw new Error("damaged mp3 tag");
      frames.push(raw.subarray(i, i + 10 + n)); i += 10 + n;
    }
    return { ver, frames, audio: raw.subarray(total) };
  }
  const isMarkers = f => String.fromCharCode(...f.subarray(0, 4)) === "GEOB" && find(f, MARK) >= 0;
  function mp3Inner(frame) {
    if (frame[8] || frame[9]) throw new Error("this mp3 cue tag is not supported");
    const body = frame.subarray(10), data = body.subarray(find(body, MARK) + MARK.length);
    return { head: body.subarray(0, body.length - data.length), data, inner: unb64(upToNul(data.subarray(2))) };
  }
  function writeMp3(raw) {
    const { ver, frames, audio } = mp3Frames(raw);
    const at = frames.findIndex(isMarkers);
    const old = at >= 0 ? mp3Inner(frames[at]) : { head: bytes("\0application/octet-stream\0\0" + MARK), inner: new Uint8Array([1, 1, 0]) };
    const made = addCue(old.inner);
    let data = cat(new Uint8Array([1, 1]), b64(made.inner));
    data = fit(data, Math.max(470, data.length + 1));
    const body = cat(old.head, data);
    const frame = cat(bytes("GEOB"), ver === 3 ? be32(body.length) : syncsafe(body.length), new Uint8Array(2), body);
    const list = frames.slice(); if (at >= 0) list[at] = frame; else list.push(frame);
    const all = cat(...list), size = all.length + 1024;
    return { pad: made.pad, out: cat(bytes("ID3"), new Uint8Array([ver, 0, 0]), syncsafe(size), all, new Uint8Array(1024), audio) };
  }

  // --- M4A/MP4: rewrite an existing markersv2 atom in place (same length, so no file offsets move).
  function mp4Region(raw) {
    const i = find(raw, "markersv2"), d = i < 0 ? -1 : find(raw, "data", i);
    if (d < 0) throw new Error("no cue tag yet: add one cue in your DJ app first (the tool cannot create it in m4a/mp4)");
    const a = d + 12, b = d - 4 + u32(raw, d - 4), outer = unb64(raw.subarray(a, b)), m = find(outer, MARK);
    if (m < 0) throw new Error("this file's cue tag is not supported");
    const start = m + MARK.length + 2, text = upToNul(outer.subarray(start));
    return { a, b, outer, start, text, inner: unb64(text) };
  }
  function writeMp4(raw) {
    const r = mp4Region(raw), made = addCue(r.inner);
    const outer = fit(cat(r.outer.subarray(0, r.start), b64(made.inner), r.outer.subarray(r.start + r.text.length)), r.outer.length);
    const out = raw.slice(); out.set(fit(b64(outer), r.b - r.a), r.a);
    return { pad: made.pad, out };
  }

  function writeCue(name, raw) {
    if (/\.mp3$/i.test(name)) return writeMp3(raw);
    if (/\.(m4a|mp4)$/i.test(name)) return writeMp4(raw);
    throw new Error("cue writing supports mp3, m4a and mp4 only");
  }
  function readCue(name, raw) {
    if (/\.mp3$/i.test(name)) { const f = mp3Frames(raw).frames.find(isMarkers); return !!f && hasTestCue(mp3Inner(f).inner); }
    return hasTestCue(mp4Region(raw).inner);
  }

  // --- Import files. The browser cannot see folder paths, so the user types it.
  function folderPath(typed, folderName) {
    const p = String(typed || "").trim().replace(/^["']|["']$/g, "").replace(/\\/g, "/").replace(/\/+$/, "");
    if (!/^(\/|[A-Za-z]:\/)/.test(p)) throw new Error("Paste the full folder path, starting with / (Mac) or a drive letter such as C: (Windows).");
    if (p.split("/").pop() !== folderName) throw new Error(`That path does not end with the chosen folder "${folderName}".`);
    return p;
  }
  const xml = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
  function rekordboxXml(path, names) {
    const url = n => "file://localhost" + (path.startsWith("/") ? "" : "/") + (path + "/" + n).split("/").map(x => /^[A-Za-z]:$/.test(x) ? x : encodeURIComponent(x)).join("/");
    // Num 2 = hot cue C, the last of the three slots the published format lists.
    const tracks = names.map((n, i) => `    <TRACK TrackID="${i + 1}" Name="${xml(n.replace(/\.[^.]+$/, ""))}" Location="${xml(url(n))}">\n      <POSITION_MARK Name="${CUE_NAME}" Type="0" Start="${(CUE_MS / 1000).toFixed(3)}" Num="2"/>\n    </TRACK>`);
    return `<?xml version="1.0" encoding="UTF-8"?>\n<DJ_PLAYLISTS Version="1.0.0">\n  <PRODUCT Name="CueTest" Version="1.0" Company="CueTest"/>\n  <COLLECTION Entries="${names.length}">\n${tracks.join("\n")}\n  </COLLECTION>\n  <PLAYLISTS>\n    <NODE Type="0" Name="ROOT" Count="1">\n      <NODE Type="1" Name="Cue test" KeyType="0" Entries="${names.length}">\n${names.map((n, i) => `        <TRACK Key="${i + 1}"/>`).join("\n")}\n      </NODE>\n    </NODE>\n  </PLAYLISTS>\n</DJ_PLAYLISTS>\n`;
  }
  function traktorNml(path, names, disk) {
    let volume = disk || "Macintosh HD", parts = path.split("/").filter(Boolean);
    if (/^[A-Za-z]:$/.test(parts[0])) volume = parts.shift();
    else if (parts[0] === "Volumes" && parts.length > 1) { parts.shift(); volume = parts.shift(); }
    const dir = "/:" + parts.map(x => x + "/:").join("");
    const entry = n => `    <ENTRY TITLE="${xml(n.replace(/\.[^.]+$/, ""))}">\n      <LOCATION VOLUME="${xml(volume)}" DIR="${xml(dir)}" FILE="${xml(n)}"/>\n      <CUE_V2 NAME="${CUE_NAME}" DISPL_ORDER="0" TYPE="0" START="${CUE_MS}.000000" LEN="0.000000" REPEATS="-1" HOTCUE="7"/>\n    </ENTRY>`;
    const key = n => `            <ENTRY><PRIMARYKEY TYPE="TRACK" KEY="${xml(volume + dir + n)}"/></ENTRY>`;
    return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n<NML VERSION="19">\n  <HEAD COMPANY="www.native-instruments.com" PROGRAM="Traktor"/>\n  <COLLECTION ENTRIES="${names.length}">\n${names.map(entry).join("\n")}\n  </COLLECTION>\n  <PLAYLISTS>\n    <NODE TYPE="FOLDER" NAME="$ROOT">\n      <SUBNODES COUNT="1">\n        <NODE TYPE="PLAYLIST" NAME="Cue test">\n          <PLAYLIST ENTRIES="${names.length}" TYPE="LIST">\n${names.map(key).join("\n")}\n          </PLAYLIST>\n        </NODE>\n      </SUBNODES>\n    </NODE>\n  </PLAYLISTS>\n</NML>\n`;
  }

  // --- Folders
  async function check(dir) {
    const tracks = [], problems = [];
    if (!dir.name.endsWith("_Test")) problems.push(`The folder name "${dir.name}" does not end in "_Test".`);
    for await (const [name, h] of dir.entries()) {
      if (CLUTTER(name)) continue;
      if (h.kind !== "file") problems.push(`Subfolder found: ${name}`);
      else if (!AUDIO.test(name)) problems.push(`Not an audio track: ${name}`);
      else tracks.push(h);
    }
    if (tracks.length !== 3) problems.push(`Found ${tracks.length} audio tracks; there must be exactly 3.`);
    tracks.sort((x, y) => x.name.localeCompare(y.name));
    return { ok: !problems.length, problems, tracks };
  }
  const read = async h => new Uint8Array(await (await h.getFile()).arrayBuffer());
  const save = async (h, data) => { const w = await h.createWritable(); await w.write(data); await w.close(); };
  const same = (x, y) => x.length === y.length && x.every((v, i) => v === y[i]);

  async function backup(testDir, parent, tracks) {
    if (await testDir.resolve(parent) !== null) throw new Error("Choose a backup folder outside the test folder.");
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const dir = await parent.getDirectoryHandle(`backup_${testDir.name}_${stamp}`, { create: true });
    for (const h of tracks) {
      const data = await read(h), copy = await dir.getFileHandle(h.name, { create: true });
      await save(copy, data);
      if (!same(await read(copy), data)) throw new Error(`Backup of ${h.name} did not verify. Nothing was changed.`);
    }
    return dir;
  }
  async function writeAll(tracks, types) {
    const results = [];
    for (const h of tracks) {
      try {
        if (types && !types.test(h.name)) throw new Error("this app is only supported for mp3");
        const made = writeCue(h.name, await read(h));
        await save(h, made.out);
        results.push({ name: h.name, ok: readCue(h.name, await read(h)), pad: made.pad });
      } catch (e) { results.push({ name: h.name, ok: false, why: e.message }); }
    }
    return results;
  }
  async function restore(backupDir, tracks) { for (const h of tracks) await save(h, await read(await backupDir.getFileHandle(h.name))); }

  // --- UI
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const supported = () => !!root.showDirectoryPicker && !/Android|iPhone|iPad|Mobile/i.test(root.navigator.userAgent);
  let shown;
  function mount(el, software, os) {
    const key = software ? `${software}|${os}` : "";
    if (shown === key) return;
    shown = key;
    if (!software) { el.innerHTML = ""; return; }
    const r = route(software, os), can = r === "tag" || r === "transfer", kind = r === "import" ? IMPORT[software] : undefined, ok = supported();
    const none = TAG[software] || IMPORT[software] ? `The tool cannot write a cue for ${esc(software)} on ${esc(os)}.` : `No cue writer for ${esc(software)}.`;
    el.innerHTML = `<button data-t="open" aria-expanded="false" style="margin-top:16px">Optional: open the test-folder tool</button>
      <section class="step" data-t="panel" style="margin-top:10px" hidden><h2>Test-folder tool</h2>
      <p><strong>⚠️ ${CALLOUT}</strong></p>
      <p class="note">Checks a folder ending in "_Test" with exactly 3 tracks${can ? `, backs it up, then adds one "${CUE_NAME}" cue at 10 seconds to each track` : kind ? `, then makes a ${kind === "xml" ? "rekordbox XML" : "Traktor NML"} import file with one "${CUE_NAME}" cue at 10 seconds per track. The tracks are not changed` : ""}. Your files stay on your computer.</p>
      <p class="note">${can ? `${TAG_NOTE[software]}${software === "VirtualDJ" ? "" : " mp4 and m4a need an existing cue."}` : kind ? `Not yet tested in ${esc(software)}. Use copies: importing may replace cues on these tracks.` : `${none} This checks the folder; add the cue by hand (Stage 4 of your prompt).`}${r === "transfer" ? ` Write on a computer, then copy the tracks to your ${esc(os)} device. Not yet tested on a device.` : ""}</p>
      <div class="nav"><button class="go" data-t="pick"${ok ? "" : " disabled"}>Choose test folder</button></div>
      <div data-t="log" role="status"></div></section>`;
    const q = t => el.querySelector(`[data-t="${t}"]`);
    const say = html => q("log").insertAdjacentHTML("beforeend", html);
    const fail = e => { if (e.name !== "AbortError") say(`<p><strong>Stopped:</strong> ${esc(e.message)}</p>`); };
    q("open").onclick = () => {
      const show = q("panel").hidden;
      q("panel").hidden = !show;
      q("open").setAttribute("aria-expanded", String(show));
      q("open").textContent = `Optional: ${show ? "close" : "open"} the test-folder tool`;
    };
    let dir, found, saved;
    q("pick").onclick = async () => {
      try {
        dir = await root.showDirectoryPicker({ mode: can ? "readwrite" : "read" });
        q("log").innerHTML = "";
        found = await check(dir);
        if (!found.ok) return say(`<p><strong>SAFETY CHECK: FAIL</strong></p><ul>${found.problems.map(p => `<li>${esc(p)}</li>`).join("")}</ul>`);
        say(`<p><strong>SAFETY CHECK: PASS</strong> ${esc(dir.name)}</p><ul>${found.tracks.map(t => `<li>${esc(t.name)}</li>`).join("")}</ul>`);
        if (kind) {
          const names = found.tracks.map(t => t.name);
          say(`<div class="field"><label>Full path of this folder (Mac: in Finder, Option+Cmd+C. Windows: Copy as path)<br><input data-t="path" style="width:100%" autocomplete="off" spellcheck="false"></label></div>
            ${kind === "nml" ? `<div class="field"><label>Mac disk name (ignored for Windows and external drives)<br><input data-t="disk" value="Macintosh HD"></label></div>` : ""}
            <div class="nav"><button class="go" data-t="make">Download import file</button></div>`);
          q("make").onclick = () => {
            try {
              const path = folderPath(q("path").value, dir.name);
              const text = kind === "xml" ? rekordboxXml(path, names) : traktorNml(path, names, q("disk").value.trim());
              const a = root.document.createElement("a");
              a.href = URL.createObjectURL(new Blob([text], { type: "text/xml" }));
              a.download = `cue_test.${kind}`; a.click();
              say(`<p>Downloaded <strong>cue_test.${kind}</strong>. Do not save it inside the test folder.</p><ol>${STEPS[software].map(x => `<li>${esc(x)}</li>`).join("")}</ol><p class="note">Then look for "${CUE_NAME}". When you are done, delete the test cue and remove anything you imported.</p>`);
            } catch (e) { fail(e); }
          };
          return;
        }
        if (!can) return;
        say(`<p class="note">Close ${esc(software)} first. Then choose where to save the backup (outside the test folder).</p><div class="nav"><button class="go" data-t="write">Choose backup folder and write cue</button></div>`);
        q("write").onclick = async () => {
          const button = q("write"); button.disabled = true;
          try {
            const parent = await root.showDirectoryPicker({ mode: "readwrite", id: "backup" });
            const again = await check(dir);
            if (!again.ok) throw new Error("The test folder changed. Choose it again.");
            saved = await backup(dir, parent, again.tracks);
            say(`<p>Backup saved in <strong>${esc(saved.name)}</strong>.</p>`);
            const res = await writeAll(again.tracks, TAG[software]);
            say(`<ul>${res.map(r => `<li>${esc(r.name)}: ${r.ok ? `cue written on pad ${r.pad}` : `not written (${esc(r.why || "could not verify")})`}</li>`).join("")}</ul>
              <p class="note">Now open the tracks in ${esc(software)} and look for "${CUE_NAME}". When you are done you can put the originals back.</p><div class="nav"><button data-t="undo">Restore from backup</button></div>`);
            q("undo").onclick = async () => { try { await restore(saved, again.tracks); say("<p>Restored the 3 tracks from the backup.</p>"); } catch (e) { fail(e); } };
          } catch (e) { button.disabled = false; fail(e); }
        };
      } catch (e) { fail(e); }
    };
  }

  const api = { mount, route, support, check, backup, writeAll, restore, writeCue, readCue, folderPath, rekordboxXml, traktorNml, CALLOUT };
  root.TestTool = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
