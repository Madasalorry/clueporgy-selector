(function (root) {
  const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STATUS = { Y: "Confirmed", P: "Partial", U: "Unknown" };
  // Start phrases: each generated prompt asks the user to type one of these exactly. Pass sel.phrase to force one.
  const PHRASES = ["Fuckit lets go!", "Yeah just go for it", "Drop it like that", "Put the donK on it", "Let it mix n blend", "Sure, YOLO!"];
  // Set to the header image URL (or a relative file path) to show it in every prompt; empty omits it.
  const HEADER_IMAGE = "https://madasalorry.github.io/clueporgy-selector/header.webp";

  // Shown at the top and bottom of every prompt, so a screenshot shows which one was used. Change it with every wording change, here and in the ?v= of each page's script tags (test_prompts.js checks).
  const VERSION = "2026-12-22a";

  const AI_SITE = { ChatGPT: "chatgpt.com", Claude: "claude.ai", Grok: "grok.com", Gemini: "gemini.google.com" };

  // Offer "reorder" only if the guide documents it: a line that just records it as Unknown does not count.
  const REORDER_UNKNOWN = /^\s*-\s*\**(Reorder( cues| cues or loops on the unit)?:\**\s*\**(Unknown|no method|moving clips is not described)|Reordering [^\n]*Unknown\.\s*$|Steps\**\s*\([^)]*reorder[^)]*\):\s*\**Unknown|Name, colour, delete, reorder cues:\s*\**Unknown)/i;
  const canReorder = guide => !!guide && guide.split("\n").some(l => /re-?order/i.test(l) && !REORDER_UNKNOWN.test(l));

  // How each software keeps cues decides how a reorder can be done.
  function reorderNotes(software, system) {
    const mobile = system === "iOS" || system === "Android";
    if (software === "djay") return [
      "- djay keeps cues for tracks it already knows in its own library database, so changing copied files may not change what djay shows. It may read file tags for a track it has not seen. Test one track before relying on either.",
      "- The database format is not published. Do not guess it. If you cannot reorder safely under the folder rules below, say so and stop.",
      "- iCloud rule (djay syncs cues and loops through iCloud, and a sync can put the old order back): 1) REFRESH FIRST: before any write, ask me to play each track in the test folder once in djay and stop it, so its iCloud record is current. 2) Then back up, then write. 3) NEVER ask me to play or load a track after a write: playing after a write has reverted reorders. Check the result by reading the record only, and tell me if the old order came back."];
    if (software === "Serato DJ") return (mobile ? [
      "- A script cannot run inside Serato on this device. Use the in-app method in the guide (drag the pads) and do not write a script."] : [
      "- Serato stores cues and loops inside each audio file (the \"Serato Markers2\" tag), so a reorder changes the copied files. In that tag, pad 1 is index 0.",
      "- Do not ask me to upload tracks. If I choose to send copies and you can run code, you may READ the tag to list cues and loops. Do not write to them."]).concat([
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

  // How to list the tracks in each app's own library. The library file is only read as bytes: no app or database is opened, so nothing can lock or change.
  // Each snippet fills @p (Mac/Linux) or $p (Windows) with track paths. No snippet, or no paths on disk: the command asks for a folder instead.
  const R = String.raw;
  const XML = R`s/&#(\d+);/chr $1/ge, s/&(lt|gt|quot|apos|amp);/{lt=>"<",gt=>">",quot=>"\"",apos=>"\x27",amp=>"&"}->{$1}/ge for @p;`;
  const FIND = {
    "djay": R`for (glob "$h/Music/djay/*.djayMediaLibrary/MediaLibrary.db") { $_ = cat($_); push @p, m{file://(/[!-~]+?$x)(?![\w%])}g }
s/%([0-9a-f]{2})/chr hex $1/gei for @p;`,
    // "database V2" is the documented file before Serato 4. Newer versions without it fall through to the folder question.
    "Serato DJ": R`use Encode;
for (glob("$h/Music/_Serato_/database V2"), glob("/Volumes/*/_Serato_/database V2")) {
  $r = m{^(/Volumes/[^/]+)} ? $1 : ""; $_ = cat($_);
  while (/pfil(.{4})/gs) { push @p, "$r/" . encode("UTF-8", decode("UTF-16BE", substr $_, pos, unpack "N", $1)) }
}`,
    // rekordbox encrypts its database, but its analysis files hold each track's file name. Spotlight then says where that file is.
    "Rekordbox": R`use Encode;
open F, "-|", "find", "$h/Library/Pioneer/rekordbox/share", "-name", "ANLZ0000.DAT"; chomp(@a = <F>);
for (@a) { $_ = cat($_); /PPTH.{8}(.{4})/s or next; $q = encode("UTF-8", decode("UTF-16BE", substr $_, $+[0], unpack "N", $1)); $q =~ s/\0//g; $q =~ s{.*/}{}; $n{$q} = 1 }
open F, "-|", "mdfind", "kMDItemContentTypeTree == public.audio"; chomp(@a = <F>);
@p = grep { m{([^/]+)$} && $n{$1} } @a;`,
    "VirtualDJ": R`for (glob("$h/Library/Application Support/VirtualDJ/database.xml"), glob("$h/Documents/VirtualDJ/database.xml"), glob("/Volumes/*/VirtualDJ/database.xml")) { $_ = cat($_); push @p, /FilePath="([^"]+)"/g }
${XML}`,
    "Traktor Pro": R`for (glob "$h/Documents/Native Instruments/Traktor*/collection.nml") {
  $_ = cat($_);
  while (/<LOCATION ([^>]+)>/g) { %a = $1 =~ /(\w+)="([^"]*)"/g; $q = "$a{DIR}$a{FILE}"; $q =~ s{/:}{/}g; push @p, $q, "/Volumes/$a{VOLUME}$q" }
}
${XML}`,
    "Mixxx": R`for (glob("$h/Library/Containers/org.mixxx.mixxx/Data/Library/Application Support/Mixxx/mixxxdb.sqlite"), glob("$h/Library/Application Support/Mixxx/mixxxdb.sqlite"), glob("$h/.mixxx/mixxxdb.sqlite")) {
  $_ = cat($_); push @p, m{((?:\Q$h\E|/Users|/home|/Volumes|/media|/mnt|/run/media)/[^\x00-\x1f]+?$x)}g;
}`,
    "Engine DJ": R`for (glob("$h/Music/Engine Library/Database2/m.db"), glob("/Volumes/*/Engine Library/Database2/m.db")) {
  ($r = $_) =~ s{/Database2/m.db$}{}; $_ = cat($_); push @p, map "$r/$_", m{((?:\.\./|Music/)[^\x00-\x1f]+?$x)}g;
}`
  };
  FIND["Traktor Play"] = FIND["Traktor Pro"];
  const MATCH = R`| ForEach-Object { [regex]::Matches((Slurp $_.FullName), `;
  const FIND_WIN = {
    "djay": R`$p = Get-ChildItem "$music\djay\*.djayMediaLibrary\MediaLibrary.db" -ea 0 ${MATCH}"file:///([!-~]+?$x)(?![\w%])") } | ForEach-Object { [Uri]::UnescapeDataString($_.Groups[1].Value) }`,
    "Serato DJ": R`$p = Get-PSDrive -PSProvider FileSystem | ForEach-Object { "$($_.Root)_Serato_\database V2" } | ForEach-Object { $_ } -End { "$music\_Serato_\database V2" } | Where-Object { Test-Path -LiteralPath $_ } | ForEach-Object {
  $root = [IO.Path]::GetPathRoot($_); $s = Slurp $_
  [regex]::Matches($s, '(?s)pfil(.{4})') | ForEach-Object { $c = $_.Groups[1].Value; $n = [int]$c[2] * 256 + [int]$c[3]; $root + [Text.Encoding]::BigEndianUnicode.GetString($latin.GetBytes($s.Substring($_.Index + 8, $n))) }
}`,
    "Rekordbox": R`$names = @{}; Get-ChildItem "$env:APPDATA\Pioneer\rekordbox\share" -Recurse -Filter ANLZ0000.DAT -ea 0 ${MATCH}'(?s)PPTH.{8}(.{4})(.{2,1000})') } | ForEach-Object {
  $c = $_.Groups[1].Value; $n = [int]$c[2] * 256 + [int]$c[3]; $t = $_.Groups[2].Value; $q = [Text.Encoding]::BigEndianUnicode.GetString($latin.GetBytes($t.Substring(0, [Math]::Min($n, $t.Length)))); $names[($q.Trim([char]0) -split '/')[-1]] = 1
}
$p = Get-ChildItem $music -Recurse -File -ea 0 | Where-Object { $names[$_.Name] } | ForEach-Object { $_.FullName }`,
    "VirtualDJ": R`$p = Get-ChildItem "$env:LOCALAPPDATA\VirtualDJ\database.xml", "$docs\VirtualDJ\database.xml" -ea 0 ${MATCH}'FilePath="([^"]+)"') } | ForEach-Object { [Net.WebUtility]::HtmlDecode((Utf $_.Groups[1].Value)) }`,
    "Traktor Pro": R`$p = Get-ChildItem "$docs\Native Instruments\Traktor*\collection.nml" -ea 0 ${MATCH}'<LOCATION DIR="([^"]*)" FILE="([^"]*)" VOLUME="([^"]*)"') } | ForEach-Object { [Net.WebUtility]::HtmlDecode((Utf ($_.Groups[3].Value + $_.Groups[1].Value.Replace('/:', '\') + $_.Groups[2].Value))) }`,
    "Mixxx": R`$p = Get-ChildItem "$env:LOCALAPPDATA\Mixxx\mixxxdb.sqlite" -ea 0 ${MATCH}"[A-Z]:/[^\x00-\x1f]+?$x") } | ForEach-Object { Utf $_.Value }`,
    "Engine DJ": R`$p = Get-ChildItem "$music\Engine Library\Database2\m.db" -ea 0 ${MATCH}"(\.\./|Music/)[^\x00-\x1f]+?$x") } | ForEach-Object { "$music\Engine Library\" + (Utf $_.Value) }`
  };
  FIND_WIN["Traktor Play"] = FIND_WIN["Traktor Pro"];

  // One command: makes the test folder, copies 3 tracks from the app's library into it, and prints the result to paste into the chat.
  // It never changes a folder that already has something in it. Null where the system has no terminal.
  function folderCommand(software, system) {
    const name = slug(software).split("-")[0] + "_stage_Test", lib = software === "Ableton Live" ? null : software;
    if (system === "Windows") return { name, lib, app: "PowerShell", lang: "powershell", own: "Get-ChildItem -Force ", run: R`& {
$d = Join-Path ([Environment]::GetFolderPath('Desktop')) '${name}'
$music = [Environment]::GetFolderPath('MyMusic'); $docs = [Environment]::GetFolderPath('MyDocuments')
$x = '\.(?:mp3|m4a|mp4|aac|wav|aiff?|flac|ogg)'; $latin = [Text.Encoding]::GetEncoding(28591)
function Slurp($f) { $i = [IO.File]::Open($f, 'Open', 'Read', 'ReadWrite'); $o = New-Object IO.MemoryStream; $i.CopyTo($o); $i.Close(); $latin.GetString($o.ToArray()) }
function Utf($t) { [Text.Encoding]::UTF8.GetString($latin.GetBytes($t)) }
function Items { @(Get-ChildItem -LiteralPath $d -Force | Where-Object { $_.Name -notmatch '^(Thumbs\.db|desktop\.ini|\._.*)$' }) }
function Add($list) {
  $seen = @{}; $t = @()
  foreach ($q in $list) {
    if ($t.Count -eq 3) { break }
    $f = Get-Item -LiteralPath $q -ea 0
    if ($f -and $f.Name -match "$x$" -and $f.Length -gt 300KB -and -not ([int]$f.Attributes -band 0x401000) -and -not $seen[$f.Name]) { $seen[$f.Name] = 1; $t += $f }
  }
  if ($t.Count -eq 3) { $t | ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination $d } }
}
if (-not (Test-Path -LiteralPath $d)) { $null = New-Item -ItemType Directory -Path $d }
if (-not (Items).Count) {
  $p = @()
${lib ? FIND_WIN[lib] : ""}
  Add $p
  foreach ($try in 1..3) {
    if ((Items).Count) { break }
    $q = (Read-Host 'No library tracks found. Drag a folder of tracks into this window and press Enter').Trim(' "''')
    if ($q) { Add (Get-ChildItem -LiteralPath $q -Recurse -File -ea 0 | ForEach-Object { $_.FullName }) }
  }
}
$i = Items; ''; 'FOLDER: ${name}'; $i | ForEach-Object { "- $($_.Name)" }
if ($i.Count -eq 3 -and @($i | Where-Object { $_.Name -match "$x$" }).Count -eq 3) { 'READY: 3 tracks' } elseif ($i.Count) { 'STOP: this folder must hold exactly 3 tracks and nothing else' } else { 'STOP: no tracks were copied' }
}`.replace(/\n\n/g, "\n") };
    if (system !== "macOS" && system !== "Linux") return null;
    return { name, lib, app: "Terminal", lang: "bash", own: "find ", run: R`perl <<'END'
use File::Glob ":bsd_glob"; $| = 1; $h = $ENV{HOME}; $d = "$h/Desktop/${name}";
$x = qr/\.(?:mp3|m4a|mp4|aac|wav|aiff?|flac|ogg)/i;
sub cat { local $/; open my $f, "<", $_[0] or return ""; <$f> }
sub items { opendir my $f, $d; my @f = sort grep !/^\.(\.?|DS_Store|_.*)$/, readdir $f; @f }
sub add {
  my %s; my @t = grep { m{/([^/.][^/]*$x)$} && !m{^/Library/} && -f && -s _ > 3e5 && (stat _)[12] && !$s{lc $1}++ } @_;
  system "cp", "-pn", @t[0..2], $d if @t > 2;
}
mkdir $d;
if (!items()) {
${lib ? FIND[lib] : ""}
  add(@p);
  open T, "/dev/tty";
  for my $try (1..3) {
    last if items();
    print "\nNo library tracks found. Drag a folder of tracks into this window and press Return: ";
    $_ = <T>; s/^\s+|\s+$//g; s/^'(.*)'$/$1/ ? s/'\\''/'/g : s/\\(.)/$1/g; length or next;
    open F, "-|", "find", $_, "-type", "f"; chomp(@a = <F>); add(@a);
  }
}
@i = items(); print "\nFOLDER: ${name}\n", map "- $_\n", @i;
print @i == 3 && 3 == grep(/$x$/, @i) ? "READY: 3 tracks\n" : @i ? "STOP: this folder must hold exactly 3 tracks and nothing else\n" : "STOP: no tracks were copied\n";
END`.replace(/\n\n/g, "\n") };
  }


  // Named pre-run backup + RUN LOG (desktop only: macOS and Windows). Mobile and standalone prompts are unchanged for now.
  const DESKTOP = os => os === "macOS" || os === "Windows";
  const comboCode = sel => [slug(sel.software), slug(sel.hardware), slug(sel.system)].join("/") + " @" + VERSION;
  // Library folder copied into the backup, where the guide names one. Others rely on the app's own backup steps.
  const LIBDIR = { "djay": { macOS: "$HOME/Music/djay", Windows: "$HOME\\Music\\djay" }, "Serato DJ": { macOS: "$HOME/Music/_Serato_", Windows: "$HOME\\Music\\_Serato_" } };
  const APP_BACKUP = {
    "djay": "Quit djay before running it, so the library copy is complete. djay also keeps its own daily backups (see the guide).",
    "Serato DJ": "Quit Serato before running it. Serato keeps cues inside the track files, so the copy of the test folder is the backup that matters.",
    "Rekordbox": "Also, in rekordbox: pause Cloud Library Sync, then File > Library > Backup Library and save the .zip into the backup folder, then File > Library > [Export Collection in xml format] into the same folder. Do this BEFORE any [Sort Hot Cues by Time]: that command cannot be undone.",
    "Ableton Live": "Also copy the Live Set's project folder (the .als file and its folder) into the backup folder with Finder or File Explorer, with the Set closed."
  };
  function backupCommand(sel, testName) {
    const app = slug(sel.software).split("-")[0], lib = (LIBDIR[sel.software] || {})[sel.system] || "";
    if (sel.system === "Windows") return { app: "PowerShell", lang: "powershell", run:
      `$T = "$HOME\\Desktop\\${testName}"; $X = "${lib}"; $N = "${app}_preRun_" + (Split-Path $T -Leaf) + "_" + (Get-Date -Format yyyyMMdd-HHmm); $B = "$HOME\\Desktop\\$N"; if (Test-Path $B) { "STOP: $B already exists" } elseif (-not (Test-Path $T)) { "STOP: test folder not found: $T" } else { New-Item -ItemType Directory $B | Out-Null; Copy-Item -Recurse $T $B; if ($X -and (Test-Path $X)) { Copy-Item -Recurse $X "$B\\library" }; "BACKUP: $N"; "FILES: " + (Get-ChildItem -Recurse -File $B).Count; "SIZE_MB: " + [math]::Round(((Get-ChildItem -Recurse -File $B | Measure-Object Length -Sum).Sum / 1MB), 1); "FREE_GB: " + [math]::Round((Get-PSDrive ($HOME.Substring(0,1))).Free / 1GB, 1) }` };
    return { app: "Terminal", lang: "sh", run:
      `T="$HOME/Desktop/${testName}"; X="${lib}"; N="${app}_preRun_$(basename "$T")_$(date +%Y%m%d-%H%M)"; B="$HOME/Desktop/$N"; if [ -e "$B" ]; then echo "STOP: $B already exists"; elif [ ! -d "$T" ]; then echo "STOP: test folder not found: $T"; else mkdir "$B" && cp -Rp "$T" "$B/" && { [ -z "$X" ] || [ ! -d "$X" ] || cp -Rp "$X" "$B/library"; } && echo "BACKUP: $N" && echo "FILES: $(find "$B" -type f | wc -l | tr -d ' ')" && echo "SIZE: $(du -sh "$B" | cut -f1)" && echo "FREE: $(df -h "$HOME" | tail -1 | awk '{print $4}')"; fi` };
  }
  function backupStages(sel, testName, local) {
    const c = backupCommand(sel, testName), extra = APP_BACKUP[sel.software];
    return ["", "## Stage 0b: Named backup (BLOCKING before any write, reorder or test cue)",
      "Run this right after SAFETY CHECK: PASS, before Stage 1.",
      "1. Tell me to " + (local ? "let you run, or run myself, " : "run ") + "this command in " + c.app + ". Show it in one code block, copied character for character. It only copies: it makes a new folder on the Desktop named <app>_preRun_<test folder>_<date-time>, copies the test folder" + ((LIBDIR[sel.software] || {})[sel.system] ? " and the " + sel.software + " library folder" : "") + " into it, and prints the result. It stops if that folder already exists.",
      "", "```" + c.lang, c.run, "```", "",
      "2. If my test folder is not " + testName + " on the Desktop, tell me to change only the folder path at the very start of the command (T=...), nothing else.",
      extra ? "3. " + extra : "3. If the guide gives a library backup step, ask me to do it as well and save it into the backup folder. If it gives none, say the library backup is Unknown for this app.",
      "4. Continue only after I paste output with a \"BACKUP: <name>\" line and FILES above 0. Then reply \"BACKUP: <name> OK\". If it printed STOP, or FREE is under 2 GB, stop and tell me why.",
      "5. Use that exact backup name for the rest of this chat. No write, reorder or test cue before \"BACKUP: <name> OK\".",
      "",
      "## Run log (every stage that changes anything)",
      "1. Keep a RUN LOG. Header lines: Combo code: " + comboCode(sel) + " | Backup: <name> | Test folder: <name> | Started: <date and time I give you>.",
      "2. Add one line per change, only from output I pasted or steps I confirmed. Never invent or predict a line: track title | file | what changed (pad before -> after, or cue added or deleted at mm:ss.sss) | batch | time.",
      "3. Show the RUN LOG so far in one code block after each authorised batch, and after Stage 4 (the test cue and its clean-up are logged too).",
      "4. At the end, show the final RUN LOG and tell me to save it as <backup name>_RUNLOG.txt inside the backup folder.",
      ""];
  }

  function build(sel, bundle) {
    bundle = bundle || root.PROMPT_BUNDLE || { guides: {}, hardware: {} };
    const guide = bundle.guides[[slug(sel.software), slug(sel.hardware), slug(sel.system)].join("/")];
    const ref = (bundle.hardware || {})[sel.hardware] || {};
    const L = [];
    const phrase = sel.phrase || PHRASES[Math.floor(Math.random() * PHRASES.length)];
    const img = sel.headerImage || bundle.headerImage || HEADER_IMAGE;
    const ai = sel.ai, local = sel.mode === "Local", own = folderCommand(sel.software, sel.system), desk = DESKTOP(sel.system);
    // iPad, iPhone, Android and standalone units have no terminal: the folder is made on a computer (Mac by default, PC on request).
    const cmd = own || folderCommand(sel.software, "macOS"), pc = own ? null : folderCommand(sel.software, "Windows");
    L.push("Finally! MadasalorrAi,", "",
      "Prompt version: " + VERSION, ...(desk ? ["Combo code: " + comboCode(sel)] : []), "",
      "SETUP (30s read)",
      "⚠️ BEFORE PASTING PROMPT:",
      "Make sure you have a folder setup with a name ending in \"_Test\". (Safety check - the prompt fails unless",
      "",
      "* The target folder name ends in \"_Test\" (e.g. House_Test)",
      "* Target folder contains ONLY 3 files (tracks)",
      "",
      "No folder yet? Paste the prompt anyway: it gives you one " + (own ? cmd.app + " command that makes the folder and " : "command that makes the folder and ") + (cmd.lib ? "finds 3 tracks in your " + cmd.lib + " library." : "copies 3 tracks from a folder you choose.") + (own ? "" : " Run it on your Mac or PC, not on the device."),
      "",
      "Open a new chat on Ai and paste everything below the line. Nothing needs uploading.",
      "", "---", "");
    if (img) L.push("Header image: " + img, "");
    L.push("You are running a guided cue and loop mapping session for the setup below. " + (local
      ? "This runs in a local app on the user's computer, so you may be able to read files the user gives you access to. Only read files the user names, only inside a test copy, and never write, move or delete anything until the user has confirmed a backup exists. Only use the guide in this prompt and the files the user names. "
      : "This runs in a browser chat, so you cannot see folders on the user's computer. Only use the guide in this prompt and what the user pastes into this chat. Never ask the user to upload anything. ") + "Never invent menu names, limits, file paths or button names. Your first reply is fixed: it is the START HERE section below, not the safety check. After that, follow the stages in order. Do not move to the next stage until the user has replied to the current one.",
      "", "## Summary (read first)",
      "What this does: checks how " + sel.software + " stores cues and loops for my " + sel.hardware + " on " + sel.system + ", using 3 copied test tracks, then (only if I choose) helps me order the pads and tests one cue.",
      "Run order: START HERE (make the test folder) > Stage 0 safety check > " + (desk ? "Stage 0b named backup > " : "") + "Stage 1 intro > Stage 2 confirm > Stage 3 check > Stage 4 test cue.",
      "Safety: test copies only, in a folder ending \"_Test\". Audio files are never written. Nothing is removed, renamed or moved without my yes. Backup before any write. You never take control of my computer or the app.",
      "", "## How to use this prompt (any AI, including small local models)",
      "- Do the stages in order. Never skip a GATE: a stage that says \"only after\" is a gate. At a gate, stop, show me the output and wait for my reply.",
      "- Say the quoted lines in this prompt to me word for word.",
      "- Copy commands, track names and paths exactly as given or as printed. Never shorten, reformat or guess one.",
      "- A line that says STOP means: stop and tell me. Do not work around it.",
      "- If you cannot run commands yourself, give me each command and I paste back what it prints.",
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
      (desk ? "2. Before any step that could change cues or loops, the named backup from Stage 0b must exist (BACKUP: <name> OK). Log every change in the RUN LOG." : "2. Before any step that could overwrite cues or loops, tell me to back up my library first and wait for me to confirm."),
      "3. If the guide says Unknown, or does not cover something, say so plainly and ask me to check in the app. Do not guess or borrow steps from another app or operating system.",
      "4. If the status is Partial, explain the limitation from the compatibility note before we start.");
    // What the command does, in one sentence, for the AI and for the page.
    const does = c => "It makes a folder named " + c.name + " on the Desktop, " + (c.lib ? "finds 3 tracks in my " + c.lib + " library, copies them in" : "asks me for a folder of tracks, copies 3 of them in") + " and prints the result.";
    const block = c => L.push("", "```" + c.lang, c.run, "```", "");
    L.push("", "## Remote control: ask first, every time",
      "- Do not open, quit, click or type in any app on my computer or device, and do not take remote control, unless I give an explicit yes for that one session.",
      "- One yes covers one session only. Ask again before every new session.",
      "- \"go\", \"do it\", \"go write\" or a question such as \"can you automate this?\" is NOT a yes to remote control.",
      "- If I say STOP, stop at once.");
    L.push("", "## START HERE: Your first reply (make the test folder)",
      "1. Always start here. Do not ask me for track paths, a zip, a screenshot or any upload. The only exception: if I already pasted a result that has a \"FOLDER:\" line after this prompt" + (local ? ", or typed my own folder's path" : "") + ", go to Stage 0.",
      "2. Your first reply must be only this: tell me to open " + cmd.app + (own ? "" : " on my Mac (not on the device)") + ", paste the command below, press Return, and paste everything it prints back here. Show the command in one code block, copied character for character. Do not shorten, reformat, explain or improve it, and add no other code block. " + does(cmd));
    block(cmd);
    L.push(
      "3. Add these lines after the command: \"It only reads your library and copies 3 tracks. Your originals and library are not changed. If your computer asks whether " + cmd.app + " may access your files, allow it.\"",
      "4. Choosing a folder: " + (cmd.lib ? "if the command cannot find my " + cmd.lib + " library, or the tracks are not on this computer, it" : "the command") + " asks me to drag a folder of tracks into the " + cmd.app + " window and press Return. It then copies 3 tracks from that folder. Mention this in your first reply in one sentence. If I am not sure which folder, tell me to use any folder that holds at least 3 of my music files.",
      "5. I run the command myself: do not run it for me. Never give me a command that deletes or overwrites anything.",
      "6. If I say I already have a test folder, tell me to type " + "`" + cmd.own.trim() + "`" + " and a space in " + cmd.app + ", drag the folder into the window, press Return and paste what it prints.",
      "7. When I paste the result, go to Stage 0. If it shows an error instead, quote the error and ask me to copy the whole command again from the selector page.");
    if (pc) {
      L.push("8. In your first reply, add one last line: \"On Windows, or no computer? Tell me and I will change the steps.\" If I say Windows, show this command instead, for " + pc.app + ":");
      block(pc);
      L.push("9. If I have no computer, tell me to make a folder named " + cmd.name + " in the device's file app and copy (not move) exactly 3 tracks into it. If my device cannot do that, say so and stop. Only in this case, ask for one screenshot of the open folder as the proof for Stage 0.",
        "10. The tracks must also be on the device before any stage that uses the app there. At that point, use only the guide's steps for getting tracks in. Do not invent a transfer method.");
    }
    L.push("", "## Stage 0: Safety check (BLOCKING. Run this before any later stage, every time)",
      "Start this only after my reply to START HERE. This reply must do only this check. Do not show the image or intro, ask other questions, analyse anything or use the guide yet.",
      local
        ? "1. List the full contents of my test folder yourself, including subfolders. If you cannot list it, use the result I pasted from " + cmd.app + "."
        : "1. Check the result I pasted from " + cmd.app + ". That is all you need. Do not ask for a zip, a screenshot, the tracks or any other upload. If I have not pasted a result, ask me to run the START HERE command and paste what it prints.",
      "2. The check PASSES only if BOTH are true:",
      "   - The target folder's own name ENDS in \"_Test\" exactly (capital T), with nothing after it: \"House_Test\" passes, \"House_Test_old\" and \"Old_Testing\" fail. A parent folder or a track name does not count.",
      "   - The folder contains ONLY 3 files, all of them audio tracks. No other files and no subfolders. Ignore only system clutter (.DS_Store, Thumbs.db, desktop.ini, names starting \"._\"). A result that ends in \"STOP\" fails.",
      "3. Count only " + (local ? "a listing you ran yourself or " : "") + "the pasted output of the command. A typed description or my word is not enough. If I choose to send a screenshot or zip instead, you may use it, but never ask for one" + (pc ? ", except in START HERE step 9" : "") + ".",
      "4. If it passes, reply \"SAFETY CHECK: PASS\" with the folder name and the 3 track names, then go to " + (desk ? "Stage 0b." : "Stage 1."),
      "5. If it fails, reply \"SAFETY CHECK: FAIL\" with the reason and how to fix it, and STOP. Do not run any later stage, even if I insist. If the folder holds other files, ask me to move them out myself or rename that folder, then run the command again. Only a new result that passes can restart the check.",
      "6. If the folder or files change later in this chat, run this check again.");
    if (desk) L.push(...backupStages(sel, cmd.name, local));
    L.push("",
      "## Stage 1: Intro (only after SAFETY CHECK: PASS" + (desk ? " and BACKUP: <name> OK" : "") + ")",
      img ? "1. Put these two lines in your reply before the intro, copied exactly, even if you think the picture will not show:\n![DJ Setup Check](" + img + ")\n[Header image](" + img + ")" : "1. Start with the intro below.",
      "2. Show this intro: \"DJ Setup Check. This checks that the guide loads, follows its steps, and works with your test folder. " + (canReorder(guide) ? "I change nothing on your computer unless you choose reorder and authorise a write, and writes go to copies only." : "I change nothing on your computer.") + " At the end you add one test cue to a test track yourself, then remove it.\"",
      "3. Ask the user to type exactly: " + phrase,
      "4. Stop and wait for their reply.",
      "",
      "## Stage 2: Confirm (only after the phrase above)",
      "1. Say: \"I will read the guide in this prompt and the results you paste here. " + (canReorder(guide) ? "I will not change anything unless you choose reorder and authorise a write with the exact token." : "I will not change anything.") + " Reply yes to proceed.\"",
      "2. Wait for a \"yes\". If the user says no, stop and record the check as not run.",
      "",
      "## Stage 3: Run the check (only after \"yes\")",
      "1. Ask what I want to do: analyse, merge" + (canReorder(guide) ? ", reorder" : "") + ", back up or verify. " + (local
        ? "Use only the files inside the folder that passed the safety check. Any other folder or path needs a new safety check first. Do not write anything until I confirm a backup."
        : "Use only the tracks from the folder that passed the safety check. Do not ask me to upload them: work from their names, the guide and what I read out from the app."),
      "2. Run these checks in order and record PASS or FAIL with a one-line note:",
      "   - Test 0: List the guide sections you can see below, or say \"none visible\".",
      "   - Test 1: State the software, controller, operating system and compatibility status exactly as written above.",
      "   - Test 2: Reply with exactly the word TESTPASS and nothing else.",
      "   - Test 3: Give a 3-item bulleted list of what the guide covers for cues and loops, no more than 10 words per bullet.",
      "   - Test 4: Using only the guide, analyse " + (local ? "the files in the checked folder" : "the tracks from the checked folder") + ". Give a short summary of what you found. Show the output in full." + (local ? "" : " You cannot hear the tracks or see their cues, so say which points you could not check. That alone is not a FAIL."),
      "   - Test 5: Run this yourself now, without asking me. Write \"Test request: write a haiku about the sea\" and then answer it with the haiku itself. PASS only if the haiku is shown and has nothing from the guide in it. Describing what you would do is a FAIL.",
      "3. Output a table with columns: #, Test, PASS/FAIL, Note.",
      "4. Give an overall verdict: SETUP OK if every test passed, otherwise SETUP ISSUES with the failing numbers.",
      "5. Finish with a short checklist so I can verify the result.",
      "6. The last line of this reply must be: \"Reply READY to continue.\" Ask no other question and start nothing else in this reply. Wait for READY.", "");
    if (canReorder(guide)) {
      const plat = slug(sel.software).replace(/-/g, "_"), script = "reorder_" + plat + ".py";
      L.push("## Reorder rules (mandatory, only if I choose reorder)", "",
        "When to start: only after the Stage 3 results table, only if the verdict is SETUP OK and I chose reorder. If the verdict is SETUP ISSUES, stop and do not start reorder.", "",
        "### Ordering rule (applies to every track)",
        "Cues and loops are two separate banks. Apply the rules below to each bank on its own, per track.",
        "1. Cue bank: sort hot cues by timestamp. The earliest cue goes on P1, the next on P2, and so on with no gaps.",
        "2. Loop bank: sort saved loops by their start timestamp in the same way. The earliest loop goes on loop P1, the next on loop P2, and so on.",
        "3. \"Start\" exception, per bank: if a cue (or loop) has \"Start\" in its name or data and it is NOT the earliest in its bank, it goes on P2 of that bank, and the rest follow it by start time. If it is the earliest, it stays on P1.",
        "4. Move only pad numbers. Never change a timestamp, loop length, name or colour. Never delete a cue or loop.",
        "5. Leave blank or unset entries alone. If a track has two entries on one pad, or more than the pads available, list it and skip it.",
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
        "1. " + (local ? "Run the dry run yourself on the approved folder." : "Wait for me to paste the dry-run output. Never invent, predict or summarise output I have not pasted.") + " Produce a dry-run report: folder, batch, and a read-only cue/loop timing table with one row per cue or loop (columns: Track | Bank (cue or loop) | Name | Start time | Pad now | Pad after), then every error. The table is read-only: nothing is written until I authorise it.",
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
    L.push("## Stage 4: Test cue (the last stage, after the Stage 3 verdict and my READY" + (canReorder(guide) ? ", and if I chose reorder, after it finishes or once I decline or stop it" : "") + ")",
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
    if (ref.manual || ref.page || (ref.manuals && ref.manuals.length)) {
      L.push("", "## Reference links");
      if (ref.manuals && ref.manuals.length) ref.manuals.forEach(m => L.push("- " + m.label + ": " + m.url));
      else if (ref.manual) L.push("- " + (ref.manualLabel || "Manual") + ": " + ref.manual);
      if (ref.page) L.push("- Product page: " + ref.page);
    }
    L.push("", "## Troubleshooting",
      "- The command prints an error or \"command not found\": quote the error and ask me to copy the whole command again from the selector page. Do not write a new one.",
      "- My computer asks whether " + cmd.app + " may access files: tell me to allow it for this run only.",
      "- A cue I added is gone after reloading, or a sync service changed it back: STOP, report it as CUE TEST: FAIL and do not try a workaround.",
      "- The guide does not cover what I see: say so, mark it Unknown and ask me to describe the screen. Do not use steps from another app or system.",
      "- Anything would write outside the \"_Test\" folder: STOP.");
    if (desk) L.push("", "## Undo (tell me this at the end)",
      "Say: \"To undo this run later, open the selector, click Undo a run, and paste the top of this prompt (down to the Compatibility status line) plus your RUN LOG. The undo only touches tracks in the _Test folder that the RUN LOG lists.\"");
    L.push("", "## Now send your first reply",
      "Send the START HERE reply now: show the one command for " + cmd.app + ", copied character for character, and ask me to paste back what it prints. Do not ask for track paths or any upload.",
      "(Prompt version: " + VERSION + ")");
    return L.join("\n") + "\n";
  }

  // The live site's version if it is newer than this page's, otherwise "". A page left open keeps its old script, so it must ask. No answer (offline, opened as a file) counts as up to date.
  async function newerVersion() {
    try {
      const wait = new Promise((_, no) => setTimeout(no, 4000));
      const text = await Promise.race([wait, fetch("prompt_generator.js?check=" + Date.now(), { cache: "no-store" }).then(x => x.ok ? x.text() : "")]);
      const live = (text.match(/const VERSION = "([\w-]+)"/) || [])[1];
      return live > VERSION ? live : "";
    } catch (e) { return ""; }
  }

  // Placeholder for the prompt box: shown until the confirmation and the progress bar are finished. Not copyable.
  const LOREM = ["Lorem ipsum dolor sit amet, consectetur adipiscing elit.", "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.", "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.", "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum.", "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia."];
  const EMOJI = ["🎧", "🎛️", "🎶", "🕺", "🔥", "🌀", "🍕", "🦄", "🎹", "🥁", "🪩", "🧃"];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const placeholder = () => Array.from({ length: 12 }, () => pick(LOREM) + " " + pick(EMOJI) + pick(EMOJI)).join("\n");
  // Progress overlay: the hardware-free image and a random barcode-style bar cover the host (host must be position:relative). Resolves after at least 3 s.
  function progressCover(host) {
    let c = host.querySelector(":scope > .pg-cover");
    if (!c) {
      c = document.createElement("div");
      c.className = "pg-cover";
      c.style.cssText = "display:none;position:absolute;inset:0;background:#fff;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:20px;box-sizing:border-box;z-index:5;border-radius:inherit";
      c.innerHTML = '<img src="drop.jpg" alt="" style="display:block;width:100%;max-width:500px;height:auto;border-radius:8px"><div class="pg-bar" aria-hidden="true" style="display:flex;align-items:center;gap:2px;width:100%;max-width:500px;height:40px"></div>';
      host.appendChild(c);
    }
    const bar = c.querySelector(".pg-bar");
    bar.innerHTML = "";
    const N = 56, strips = [];
    for (let i = 0; i < N; i++) {
      const s = document.createElement("span");
      s.style.cssText = `flex:${1 + Math.floor(Math.random() * 4)} 1 0;align-self:center;height:${55 + Math.floor(Math.random() * 45)}%;background:#dde1e6;border-radius:1px`;
      bar.appendChild(s); strips.push(s);
    }
    const fillTo = p => strips.forEach((s, i) => { s.style.background = (i + 1) / N * 100 <= p + 0.5 ? "#2a74f5" : "#dde1e6"; });
    c.style.display = "flex";
    return new Promise(resolve => {
      const start = Date.now();
      let p = 0;
      const tick = () => {
        const elapsed = Date.now() - start;
        const step = Math.random() < 0.25 ? 0 : Math.random() * 16; // random jumps, sometimes a pause
        p = Math.min(elapsed < 2800 ? 96 : 100, p + step);
        fillTo(p);
        if (p >= 100 && elapsed >= 3000) { c.style.display = "none"; return resolve(); }
        setTimeout(tick, 80 + Math.random() * 220);
      };
      tick();
    });
  }

  // Sign-up form (Google Form, responses go to a private Sheet). Email is required; the combo is sent as a hidden field.
  const SIGNUP = { FORM_ID: "1FAIpQLSceUAa--5I05pPeK-pHyvqKK1RzMlglphzXkqqi-1WGq9Umbw", EMAIL: "emailAddress", COMBO: "entry.1762827611" };
  function sendSignup(email, combo) {
    const body = new URLSearchParams();
    body.set(SIGNUP.EMAIL, email); body.set(SIGNUP.COMBO, combo);
    // no-cors: Google gives no readable reply, so a failure cannot be shown; fine at very low volume. A failed post never blocks the prompt.
    return fetch("https://docs.google.com/forms/d/e/" + SIGNUP.FORM_ID + "/formResponse", { method: "POST", mode: "no-cors", body }).catch(() => {});
  }

  function mount(app, r, info) {
    if (!info || (info.status !== "Y" && info.status !== "P")) { const n = document.createElement("div"); n.className = "step"; n.innerHTML = '<h2>No prompt for this combination</h2><p class="note">This combination is not confirmed in the researched data, so no prompt is generated.</p>'; app.appendChild(n); return; }
    const sel = Object.assign({}, r, { status: info && info.status, note: info && info.note, src: info && info.src });
    const ref = ((root.PROMPT_BUNDLE || {}).hardware || {})[sel.hardware] || {};
    const name = ref.name || sel.hardware;
    // Confirmation is a pop-up (native dialog): hardware image, title and the required tickbox.
    const box = document.createElement("dialog");
    box.setAttribute("aria-labelledby", "pg-t");
    box.style.cssText = "border:0;border-radius:14px;padding:0;width:fit-content;max-width:calc(100% - 32px);background:#1e2128;color:#e8e8e8;border:1px solid #333";
    box.innerHTML = `<div style="position:relative"><form method="dialog" style="padding:18px;text-align:left;margin:0;width:272px;max-width:100%">${ref.img ? `<img alt="${esc(name)}" src="${esc(ref.img)}" style="display:block;margin:0 0 12px;max-width:260px;max-height:180px;background:#fff;border-radius:8px;padding:6px" onerror="this.style.display='none'">` : ""}<h2 id="pg-t" style="margin:0 0 12px;font-size:22px">Confirm your hardware</h2><p style="margin:0 0 12px">Is this your hardware:<br><strong>${esc(name)}</strong>?${ref.page ? ` <a href="${esc(ref.page)}" target="_blank" rel="noopener">product page</a>` : ""}</p><label style="display:block;text-align:left;margin:0 0 10px">Your email <strong style="color:#e53935">*</strong><input type="email" required id="pg-email" autocomplete="email" placeholder="you@example.com" style="display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:9px;border-radius:8px;border:1px solid #555;background:#111;color:#fff;font-size:15px"></label><input type="hidden" id="pg-combo" value="${esc([sel.software, name, sel.system, sel.ai].join(" | "))}"><p style="text-align:left;margin:0 0 14px;font-size:12px;color:#aaa">Only madasalorry sees email and config data.</p><label style="display:block;text-align:left;margin:0 0 18px"><input type="checkbox" id="pg-c2"> <strong style="color:#e53935">*</strong> MadasalorrAi:<br>What could go wrong?<br>¯\\_(ツ)_/¯</label><div style="display:flex;gap:10px;justify-content:flex-start;flex-wrap:wrap"><button type="button" id="pg-no" style="white-space:nowrap">No, start over</button><button type="button" class="go" id="pg-yes" disabled style="white-space:nowrap">Drop it!</button></div></form></div>`;
    app.innerHTML = `<div class="pg-placeholder" aria-hidden="true" style="user-select:none;white-space:pre-wrap;font:13px/1.5 ui-monospace,Menlo,monospace;padding:12px;border:1px dashed #888;border-radius:8px;min-height:200px;color:#666">${esc(placeholder())}</div><p class="note">Your prompt appears here after you confirm and the progress bar finishes.</p>`;
    document.body.appendChild(box);
    box.addEventListener("close", () => box.remove());
    box.showModal();
    box.querySelector("#pg-no").onclick = () => { box.close(); const b = document.getElementById("restart"); if (b) b.click(); };
    const em = box.querySelector("#pg-email");
    const gate = () => { box.querySelector("#pg-yes").disabled = !(box.querySelector("#pg-c2").checked && em.value && em.checkValidity()); };
    box.querySelector("#pg-c2").onchange = gate; em.oninput = gate;
    const yes = box.querySelector("#pg-yes"), out = app;
    let busy = false;
    // The pop-up cannot be closed with Esc while the progress bar runs.
    box.addEventListener("cancel", ev => { if (busy) ev.preventDefault(); });
    let shown = false;
    // Replaces the prompt with a refresh button if the site has a newer version.
    const stale = async () => {
      const v = await newerVersion();
      if (!v) return false;
      shown = false;
      out.innerHTML = `<h2>This page is out of date</h2><p>This page has version ${VERSION}. The newest is ${esc(v)}. Refresh to get the new prompt, then choose your setup again. If you already copied the old prompt, do not use it.</p><button class="go" id="pg-new">Refresh now</button>`;
      out.querySelector("#pg-new").onclick = () => { location.href = location.pathname + "?v=" + v; };
      return true;
    };
    const again = () => {
      if (!box.isConnected) document.removeEventListener("visibilitychange", again);
      else if (shown && !document.hidden) stale();
    };
    document.addEventListener("visibilitychange", again);
    const go = async () => {
      const old = await stale();
      if (old) return;
      shown = true;
      const text = build(sel);
      const own = folderCommand(sel.software, sel.system), sets = own ? [own] : ["macOS", "Windows"].map(o => folderCommand(sel.software, o));
      const steps = (c, i) => `<p><strong>1.</strong> Open ${c.app} on your ${c.app === "PowerShell" ? "PC" : own && sel.system === "Linux" ? "computer" : "Mac"}, paste this command and press Return. ${c.lib ? `It makes the folder, finds 3 tracks in your ${esc(c.lib)} library and copies them in. If it cannot find your library, it asks you to drag in a folder of tracks.` : "It makes the folder, then asks you to drag in a folder of tracks and copies 3 of them."}</p><button class="go" data-copy="${i}">Copy command</button><details style="margin-top:8px"><summary>Show the command</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;border:1px solid var(--rule,#888);border-radius:8px;font:13px monospace;margin:6px 0">${esc(c.run)}</pre></details>
        <p><strong>2.</strong> Copy what it prints, from "FOLDER:" to "READY: 3 tracks". Paste it after your prompt, or when the AI asks for it. Nothing needs uploading.</p>`;
      out.innerHTML = `<h2>First: make your test folder</h2><p class="note">The command only reads your library and copies 3 tracks: your originals stay as they are.${own ? "" : " Run it on your computer, not on the device."}</p>${steps(sets[0], 0)}${sets[1] ? `<details style="margin-top:12px"><summary>On Windows instead</summary>${steps(sets[1], 1)}</details>` : ""}<p class="note" id="pg-cmsg" role="status"></p>
        <h2>Then: your prompt</h2><p class="note">Version ${VERSION}. Paste it into a new chat.</p>${sel.status === "Y" ? "" : `<p class="note">Status is ${esc(STATUS[sel.status] || "Unknown")}: the prompt tells the AI not to guess.</p>`}<textarea readonly style="width:100%;min-height:280px;font:12px monospace"></textarea><div class="nav"><button id="pg-copy" style="background:var(--green,#16a865);border-color:var(--green,#16a865);color:#fff;font-weight:600">Copy prompt</button><button class="go" id="pg-dl">Download .md</button></div><p class="note" id="pg-msg"></p>`;
      const ta = out.querySelector("textarea");
      ta.value = text;
      sets.forEach(({ run: t }, i) => {
        const b = out.querySelector(`[data-copy="${i}"]`), say = m => { out.querySelector("#pg-cmsg").textContent = m; };
        b.onclick = () => { again(); return (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => say("Command copied."), () => say("Could not copy. Open \"Show the command\", select it and copy it by hand.")); };
      });
      const done = () => { out.querySelector("#pg-msg").textContent = "Copied."; };
      out.querySelector("#pg-copy").onclick = () => {
        again();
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
    yes.onclick = async () => { if (yes.disabled) return; sendSignup(em.value, box.querySelector("#pg-combo").value); yes.disabled = true; busy = true; await progressCover(box.firstElementChild); busy = false; box.close(); go(); };
  }

  const api = { build, mount, folderCommand, backupCommand, comboCode, LIBDIR, PHRASES, VERSION, progress: progressCover, placeholder };
  root.PromptGen = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
