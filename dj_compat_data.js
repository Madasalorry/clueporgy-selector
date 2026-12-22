// DJ setup reference data. Single source of truth for the selector and reference table.
// Compiled 11 Dec 2026 from 7 research agents; updated 12 Dec 2026 from verified research (new_combos_report.json). Rules: see RUN_GUIDE_read_first.md.
// Status codes: Y = supported, P = partial, U = unknown (no qualifying source).
// An OS missing from "os" means not supported (official list excludes it, or the software does not run there).
// notSupported lists pairs an official source explicitly says do not work. Any other pair missing from "compat" is Unknown (absence from a list is not enough).

const DJ_DATA = {
  compiled: "2026-12-12",

  software: {
    "djay": {
      platforms: ["macOS","Windows","iOS","Android"],
      minOS: { macOS: "macOS 12", Windows: "Windows 10 22H2", iOS: "iOS/iPadOS 15", Android: "Android 10" },
      minOSSrc: "https://help.algoriddim.com/user-manual/djay-pro-mac/getting-started/requirements"
    },
    "Serato DJ": {
      platforms: ["macOS","Windows","iOS"],
      minOS: { macOS: "macOS 12 (inferred)", Windows: "Unknown", iOS: "iOS/iPadOS 18.6 (26 recommended)" },
      minOSSrc: "https://serato.com/dj/for-ios/release-notes"
    },
    "Rekordbox": {
      platforms: ["macOS","Windows","iOS","Android"],
      minOS: { macOS: "macOS 13", Windows: "Windows 10", iOS: "iOS/iPadOS 17", Android: "Android 13" },
      minOSSrc: "https://rekordbox.com/en/download/"
    },
    "Ableton Live": {
      platforms: ["macOS","Windows","Standalone"],
      minOS: { macOS: "macOS 14.8.9 (Live 13) / 11.7.10 (Live 12)", Windows: "Windows 11 24H2 (Live 13) / Windows 10 22H2 (Live 12)", Standalone: "Push 3 Standalone, Live Intro or higher" },
      minOSSrc: "https://www.ableton.com/en/shop/live-13/"
    },
    "VirtualDJ": {
      platforms: ["macOS","Windows"],
      minOS: { macOS: "Unknown (VirtualDJ's own pages disagree: macOS 10.14/10.15 vs macOS 12 to 27)", Windows: "Windows 10 (1709 or later)" },
      minOSSrc: "https://www.virtualdj.com/wiki/Minimum system requirements.html"
    },
    "Mixxx": {
      platforms: ["macOS","Windows","Linux"],
      minOS: { macOS: "macOS 11", Windows: "Windows 10 build 1809", Linux: "Ubuntu 22.04 or later" },
      minOSSrc: "https://mixxx.org/download/"
    },
    "Traktor Pro": {
      platforms: ["macOS","Windows"],
      minOS: { macOS: "13 Ventura (Traktor Pro 4)", Windows: "Windows 11 (4.5.1 and later; Windows 10 stays on 4.5.0)" },
      minOSSrc: "https://support.native-instruments.com/support/solutions/articles/69000879296-native-instruments-macos-compatibility"
    },
    "Traktor Play": {
      platforms: ["macOS","Windows"],
      minOS: { macOS: "Unknown", Windows: "Unknown" },
      minOSSrc: "https://docs.native-instruments.com/online-guides/traktor-play-user-guide/en/setting-up-traktor-play"
    },
    "Engine DJ": {
      platforms: ["Standalone"],
      minOS: { Standalone: "Engine DJ OS on the unit" },
      minOSSrc: "https://enginedj.com/hardware"
    }
  },

  // compat[software][controller] = { os: {OS: status}, note, src }
  compat: {
    "djay": {
      "Pioneer DDJ-FLX4": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "Y" }, note: "", src: "https://www.algoriddim.com/hardware" },
      "Pioneer DDJ-FLX2": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "Y" }, note: "Listed by AlphaTheta", src: "https://alphatheta.com/en/product/dj-controller/ddj-flx2/black/" },
      "Pioneer DDJ-200": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "Y" }, note: "", src: "https://www.algoriddim.com/hardware" },
      "Pioneer DDJ-400": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "Not on Android list", src: "https://www.algoriddim.com/hardware" },
      "Pioneer DDJ-RB": { os: { macOS: "Y", Windows: "Y" }, note: "Mac and Windows only on Algoriddim's hardware page (not on the iOS or Android lists)", src: "https://www.algoriddim.com/hardware" },
      "Pioneer DDJ-REV1": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "Not on Android list", src: "https://www.algoriddim.com/hardware" },
      "Pioneer DDJ-FLX6": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "U" }, note: "Android not stated", src: "https://www.algoriddim.com/hardware" },
      "Pioneer DDJ-REV7": { os: { macOS: "Y", Windows: "Y", iOS: "P", Android: "U" }, note: "No jog-wheel screens on iOS; Android not stated", src: "https://www.algoriddim.com/hardware" },
      "Pioneer DDJ-FLX10": { os: { macOS: "Y", Windows: "Y", iOS: "P" }, note: "No DVS on Windows on Arm; no jog screens on iOS; djay Pro subscription", src: "https://www.algoriddim.com/hardware" },
      "Pioneer DDJ-GRV6": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "U" }, note: "Listed by AlphaTheta; Android not stated", src: "https://alphatheta.com/en/product/dj-controller/ddj-grv6/black/" },
      "Pioneer DDJ-1000": { os: { macOS: "Y", Windows: "Y" }, note: "Not on iOS/Android lists", src: "https://www.algoriddim.com/hardware" },
      "Pioneer DDJ-800": { os: { macOS: "P", Windows: "P" }, note: "No jog screens, some FX missing", src: "https://www.algoriddim.com/hardware" },
      "Numark Mixtrack Pro FX": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "Not on Android list", src: "https://www.algoriddim.com/hardware" },
      "Numark Mixtrack Platinum FX": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "Not on Android list", src: "https://www.algoriddim.com/hardware" },
      "Numark Party Mix II": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "Not on Android list", src: "https://www.algoriddim.com/hardware" },
      "Numark Party Mix Live": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "Numark also says Android not supported", src: "https://www.algoriddim.com/hardware" },
      "Numark Party Mix III": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "Y" }, note: "", src: "https://www.algoriddim.com/hardware" },
      "Numark MixTrack Go": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "Y" }, note: "", src: "https://www.algoriddim.com/hardware" },
      "Denon DJ MC7000": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "Not on Android list", src: "https://www.algoriddim.com/hardware" },
      "Denon DJ SC Live 2": { os: { macOS: "P", Windows: "P", iOS: "P" }, note: "Controller screen not supported", src: "https://www.algoriddim.com/hardware" },
      "Denon DJ SC Live 4": { os: { macOS: "P", Windows: "P", iOS: "P" }, note: "Controller screen not supported", src: "https://www.algoriddim.com/hardware" },
      "NI Traktor Kontrol S2 MK3": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "Not on Android list", src: "https://www.algoriddim.com/hardware" },
      "NI Traktor Kontrol S3": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "Not on Android list", src: "https://www.algoriddim.com/hardware" },
      "NI Traktor Kontrol S4 MK3": { os: { macOS: "P", Windows: "P" }, note: "Unofficial user-made HID-to-MIDI bridge (beta) only", src: "https://community.algoriddim.com/t/hid-midi-bridge-for-traktor-s4-mk3/43609" },
      "No controller (laptop keyboard/mouse)": { os: { macOS: "Y", Windows: "Y" }, note: "Pre-cue needs Split Output and a split cable", src: "https://help.algoriddim.com/user-manual/djay-pro-mac/settings/keyboard-mouse" },
      "MacBook / MacBook Pro (laptop keyboard/mouse)": { os: { macOS: "Y" }, note: "Pre-cue needs Split Output and a split cable", src: "https://help.algoriddim.com/user-manual/djay-pro-mac/settings/keyboard-mouse" },
      "iPad (touch, no controller)": { os: { iOS: "Y" }, note: "Pre-cue needs Split Output, split cable and PRO", src: "https://help.algoriddim.com/topic/first-steps/audio-setup" },
      "Android device (touch, no controller)": { os: { Android: "Y" }, note: "Pre-cue needs Split Output, split cable and PRO", src: "https://help.algoriddim.com/topic/first-steps/audio-setup?os=android" },
      "Numark NS4FX": { os: { macOS: "P", Windows: "P" }, note: "Numark names djay Pro AI as compatible; neither Numark nor Algoriddim states the OS", src: "https://www.numark.com/product/ns4fx" },
      "Reloop Mixtour Pro": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "Y" }, note: "", src: "https://www.reloop.com/reloop-mixtour-pro" },
      "Reloop Buddy": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "Y" }, note: "", src: "https://www.reloop.com/reloop-buddy" },
      "Reloop Ready": { os: { iOS: "Y" }, note: "iOS plug-and-play; other platforms not stated by Reloop", src: "https://www.reloop.com/reloop-ready" },
      "Reloop Mixon 4": { os: { macOS: "Y", iOS: "Y" }, note: "Reloop lists macOS and iOS only", src: "https://www.reloop.com/reloop-mixon-4" }
    },
    "Serato DJ": {
      "Pioneer DDJ-FLX4": { os: { macOS: "P", Windows: "P", iOS: "Y" }, note: "Serato DJ Lite unlocked free; Pro is a paid upgrade", src: "https://serato.com/dj/hardware/pioneer-ddj-flx4" },
      "Pioneer DDJ-FLX2": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Listed by AlphaTheta; iOS not stated", src: "https://alphatheta.com/en/product/dj-controller/ddj-flx2/black/" },
      "Pioneer DDJ-400": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "", src: "https://serato.com/dj/for-ios/release-notes" },
      "Pioneer DDJ-REV1": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "", src: "https://serato.com/dj/for-ios/release-notes" },
      "Pioneer DDJ-SB3": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "", src: "https://serato.com/dj/for-ios/release-notes" },
      "Pioneer DDJ-REV5": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Listed by Pioneer; iOS not stated", src: "https://www.pioneerdj.com/en-us/news/2023/ddj-rev5-scratch-style-2-channel-performance-dj-controller/" },
      "Pioneer DDJ-REV7": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Listed by Pioneer; iOS not stated", src: "https://www.pioneerdj.com/en/news/2022/ddj-rev7-scratch-style-2-channel-professional-dj-controller" },
      "Pioneer DDJ-FLX10": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Listed by Pioneer; iOS not stated", src: "https://www.pioneerdj.com/en-us/product/controller/ddj-flx10/black/specifications/" },
      "Pioneer DDJ-FLX6-GT": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Listed by Pioneer; iOS not stated", src: "https://www.pioneerdj.com/en/news/2022/ddj-flx6-gt-4-channel-dj-controller-for-multiple-dj-applications/" },
      "Pioneer DDJ-GRV6": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Listed by AlphaTheta; iOS not stated", src: "https://alphatheta.com/en/product/dj-controller/ddj-grv6/black/" },
      "Numark Mixtrack Pro FX": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "", src: "https://serato.com/dj/for-ios/release-notes" },
      "Numark Mixtrack Platinum FX": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "", src: "https://serato.com/dj/for-ios/release-notes" },
      "Numark Party Mix II": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "", src: "https://serato.com/dj/for-ios/release-notes" },
      "Numark Party Mix Live": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "", src: "https://serato.com/dj/for-ios/release-notes" },
      "Numark NS4FX": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Listed by Numark; iOS not stated", src: "https://www.numark.com/product/ns4fx" },
      "Denon DJ MC7000": { os: { macOS: "Y", Windows: "Y", iOS: "Y" }, note: "", src: "https://serato.com/dj/for-ios/release-notes" },
      "Denon DJ SC Live 2": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Serato DJ Pro licence included; iOS not stated", src: "http://www.denondj.com/sclive2" },
      "Denon DJ SC Live 4": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Serato DJ Pro included; iOS not stated", src: "http://www.denondj.com/sclive4" },
      "Denon DJ Prime 4+": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Serato DJ Pro in computer mode; iOS not stated", src: "https://www.denondj.com/prime-4-plus" },
      "Denon DJ Prime Go+": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Listed by Denon; iOS not stated", src: "https://www.denondj.com/prime-go-plus" },
      "NI Traktor Kontrol S2 MK3": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Serato sources conflict on iOS", src: "https://the-drop.serato.com/announcements/a-new-era-of-hardware-support/" },
      "NI Traktor Kontrol S3": { os: { macOS: "Y", Windows: "Y", iOS: "U" }, note: "Serato sources conflict on iOS", src: "https://the-drop.serato.com/announcements/a-new-era-of-hardware-support/" },
      "Ableton Push / Akai APC (MIDI)": { os: { macOS: "P", Windows: "P", iOS: "U" }, note: "Generic MIDI mapping only, as a secondary controller", src: "https://support.serato.com/hc/en-us/articles/209377487-MIDI-mapping-with-Serato-DJ" },
      "No controller (laptop keyboard/mouse)": { os: { macOS: "Y", Windows: "Y" }, note: "Lite Practice Mode: 2 virtual decks", src: "https://serato.com/dj/lite" },
      "MacBook / MacBook Pro (laptop keyboard/mouse)": { os: { macOS: "Y" }, note: "Lite Practice Mode: 2 virtual decks", src: "https://serato.com/dj/lite" },
      "iPad (touch, no controller)": { os: { iOS: "Y" }, note: "Recommended: iPad Air 2020, iPad 2022, iPad M5 2025", src: "https://serato.com/dj/for-ios/getting-started" },
      "Pioneer DDJ-FLX6": { os: { macOS: "Y", Windows: "Y" }, note: "Serato DJ Pro unlocked free with the controller", src: "https://serato.com/dj/hardware/pioneer-ddj-flx6" },
      "Pioneer DDJ-1000SRT": { os: { macOS: "Y", Windows: "Y" }, note: "Serato DJ Pro unlocked free; this is the Serato version of the DDJ-1000", src: "https://serato.com/dj/hardware/pioneer-ddj-1000srt" },
      "Pioneer DDJ-RB": { os: { macOS: "Y", Windows: "Y" }, note: "Unlocks Serato DJ Lite free; Serato DJ Pro is a paid upgrade. iOS not stated", src: "https://serato.com/dj/hardware/pioneer-ddj-rb" },
      "Pioneer XDJ-RX3": { os: { macOS: "Y", Windows: "Y" }, note: "Serato DJ Pro; OS taken from Serato's Mac and PC download page", src: "https://serato.com/dj/hardware" },
      "Pioneer XDJ-XZ": { os: { macOS: "Y", Windows: "Y" }, note: "Serato DJ Pro; OS taken from Serato's Mac and PC download page", src: "https://serato.com/dj/hardware" },
      "Pioneer OPUS-QUAD": { os: { macOS: "Y", Windows: "Y" }, note: "Serato DJ Pro; OS taken from Serato's Mac and PC download page", src: "https://serato.com/dj/hardware" },
      "Pioneer OMNIS-DUO": { os: { macOS: "Y", Windows: "Y" }, note: "Serato DJ Lite free; Pro is a paid upgrade", src: "https://serato.com/dj/hardware/alphatheta-omnis-duo" },
      "NI Traktor Kontrol Z2": { os: { macOS: "Y", Windows: "Y" }, note: "HID mode or Serato DVS needs a full Serato DJ Pro licence", src: "https://serato.com/dj/hardware/native-instruments-traktor-kontrol-z2" },
      "Denon DJ MCX8000": { os: { macOS: "Y", Windows: "Y" }, note: "Serato DJ Pro", src: "https://serato.com/dj/hardware/denon-dj-mcx8000" },
      "Denon DJ MC4000": { os: { macOS: "Y", Windows: "Y" }, note: "Serato DJ Lite free; Pro is a paid upgrade", src: "https://serato.com/dj/hardware/denon-dj-mc4000" },
      "Denon DJ MC6000MK2": { os: { macOS: "Y", Windows: "Y" }, note: "Serato DJ Lite free; Pro needed for HID or DVS", src: "https://serato.com/dj/hardware/denon-dj-mc6000mk2" },
      "Reloop Ready": { os: { macOS: "Y", Windows: "Y" }, note: "Serato DJ Lite included; Pro is a paid upgrade", src: "https://www.reloop.com/reloop-ready" },
      "Reloop Mixon 4": { os: { macOS: "Y", Windows: "Y" }, note: "Serato DJ Pro (Mac/PC)", src: "https://www.reloop.com/reloop-mixon-4" }
    },
    "Rekordbox": {
      "Pioneer DDJ-FLX4": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "Y" }, note: "Mobile: USB-C or Bluetooth", src: "https://rekordbox.com/en/support/faq/connecting-to-dj-units/" },
      "Pioneer DDJ-FLX2": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "Y" }, note: "", src: "https://rekordbox.com/en/support/faq/connecting-to-dj-units/" },
      "Pioneer DDJ-200": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "Y" }, note: "", src: "https://rekordbox.com/en/support/faq/connecting-to-dj-units/" },
      "Pioneer DDJ-GRV6": { os: { macOS: "Y", Windows: "Y", iOS: "Y", Android: "Y" }, note: "iOS: USB only, channels 1-2. Android: sources conflict on USB-C", src: "https://rekordbox.com/en/support/faq/connecting-to-dj-units-android" },
      "Pioneer DDJ-FLX10": { os: { macOS: "Y", Windows: "Y" }, note: "Not on mobile list", src: "https://rekordbox.com/en/support/hardware-unlock" },
      "Pioneer DDJ-FLX6-GT": { os: { macOS: "Y", Windows: "Y" }, note: "Not on mobile list", src: "https://rekordbox.com/en/support/hardware-unlock" },
      "Pioneer DDJ-400": { os: { macOS: "Y", Windows: "Y" }, note: "Not on mobile list", src: "https://rekordbox.com/en/support/hardware-unlock" },
      "Pioneer DDJ-RB": { os: { macOS: "Y", Windows: "Y" }, note: "Listed on Pioneer's DDJ-RB software page (rekordbox dj). Not on rekordbox iOS/Android lists", src: "https://www.pioneerdj.com/en/support/software-information/ddj-rb/" },
      "Pioneer DDJ-800": { os: { macOS: "Y", Windows: "Y" }, note: "Not on mobile list", src: "https://rekordbox.com/en/support/hardware-unlock" },
      "Pioneer DDJ-1000": { os: { macOS: "Y", Windows: "Y" }, note: "Not on mobile list", src: "https://rekordbox.com/en/support/hardware-unlock" },
      "Pioneer DDJ-REV5": { os: { macOS: "Y", Windows: "Y" }, note: "Not on mobile list", src: "https://rekordbox.com/en/support/hardware-unlock" },
      "Pioneer DDJ-REV7": { os: { macOS: "Y", Windows: "Y" }, note: "Not on mobile list", src: "https://rekordbox.com/en/support/hardware-unlock" },
      "Pioneer DDJ-WeGO4": { os: { macOS: "Y", Windows: "Y" }, note: "Not on mobile list", src: "https://rekordbox.com/en/support/hardware-unlock" },
      "Pioneer DDJ-XP2": { os: { macOS: "Y", Windows: "Y" }, note: "Not on mobile list", src: "https://rekordbox.com/en/support/hardware-unlock" },
      "No controller (laptop keyboard/mouse)": { os: { macOS: "P", Windows: "P" }, note: "Keyboard control needs a subscription plan", src: "https://rekordbox.com/en/support/faq/mixpoint-link-7/" },
      "MacBook / MacBook Pro (laptop keyboard/mouse)": { os: { macOS: "P" }, note: "Keyboard control needs a subscription plan", src: "https://rekordbox.com/en/support/faq/mixpoint-link-7/" },
      "iPad (touch, no controller)": { os: { iOS: "Y" }, note: "Free Lite Mode is limited", src: "https://rekordbox.com/en/support/faq/about-ios/" },
      "Android device (touch, no controller)": { os: { Android: "Y" }, note: "Lite Mode has no cues, loops, EQ or recording", src: "https://rekordbox.com/en/support/faq/about-android" },
      "Pioneer DDJ-FLX6": { os: { macOS: "Y", Windows: "Y" }, note: "", src: "https://rekordbox.com/en/support/hardware-unlock" },
      "Pioneer XDJ-RX3": { os: { macOS: "Y", Windows: "Y" }, note: "All-in-one system; Hardware Unlock", src: "https://rekordbox.com/en/support/link/" },
      "Pioneer XDJ-XZ": { os: { macOS: "Y", Windows: "Y" }, note: "All-in-one system; Hardware Unlock", src: "https://rekordbox.com/en/support/link/" },
      "Pioneer OPUS-QUAD": { os: { macOS: "Y", Windows: "Y" }, note: "All-in-one system; Hardware Unlock", src: "https://rekordbox.com/en/support/link/" },
      "Pioneer OMNIS-DUO": { os: { macOS: "Y", Windows: "Y" }, note: "All-in-one system; Hardware Unlock", src: "https://rekordbox.com/en/support/link/" }
    },
    "Ableton Live": {
      "Ableton Push 2": { os: { macOS: "Y", Windows: "Y" }, note: "Needs Live 9.5+", src: "https://help.ableton.com/hc/articles/115000036770" },
      "Ableton Push 3 (tethered)": { os: { macOS: "Y", Windows: "Y" }, note: "Needs Live 11.3+ (Intro or higher)", src: "https://help.ableton.com/hc/articles/115000036770" },
      "Ableton Push 3 Standalone": { os: { Standalone: "Y" }, note: "Runs Live on the device; no third-party plug-ins", src: "https://www.ableton.com/en/push/tech-specs/" },
      "Akai APC40 MKII": { os: { macOS: "Y", Windows: "Y" }, note: "Dedicated Live controller", src: "https://www.ableton.com/en/products/controllers/" },
      "Akai APC mini MK2": { os: { macOS: "Y", Windows: "Y" }, note: "Needs Live 11.2.7+", src: "https://support.akaipro.com/en/support/solutions/articles/69000826280" },
      "Akai APC Key 25 MK2": { os: { macOS: "Y", Windows: "Y" }, note: "Needs Live 11.2.7+", src: "https://support.akaipro.com/en/support/solutions/articles/69000826281" },
      "NI Traktor Kontrol S2 MK3": { os: { macOS: "P", Windows: "P" }, note: "MIDI mode and manual mapping only", src: "https://support.native-instruments.com/support/solutions/articles/69000879498-how-to-use-your-traktor-kontrol-device-as-a-midi-controller-with-ableton-live" },
      "NI Traktor Kontrol S3": { os: { macOS: "P", Windows: "P" }, note: "MIDI mode and manual mapping only", src: "https://support.native-instruments.com/support/solutions/articles/69000879498-how-to-use-your-traktor-kontrol-device-as-a-midi-controller-with-ableton-live" },
      "No controller (laptop keyboard/mouse)": { os: { macOS: "Y", Windows: "Y" }, note: "", src: "https://www.ableton.com/en/shop/live-13/" },
      "MacBook / MacBook Pro (laptop keyboard/mouse)": { os: { macOS: "Y" }, note: "", src: "https://www.ableton.com/en/shop/live-13/" }
    },
    "VirtualDJ": {
      "Numark NS4FX": { os: { macOS: "Y", Windows: "Y" }, note: "Numark page names Virtual DJ as compatible", src: "https://www.numark.com/product/ns4fx" },
      "Pioneer DDJ-RB": { os: { macOS: "Y", Windows: "Y" }, note: "VirtualDJ setup page; controller licence required (Pro Infinity, Pro Subscription or Plus DDJ-RB). Setup page names drivers for Windows and Mac", src: "https://www.virtualdj.com/manuals/hardware/pioneer/ddjrb/setup.html" }
    },
    "Mixxx": {
      "Pioneer DDJ-FLX4": { os: { macOS: "Y", Windows: "Y", Linux: "Y" }, note: "Listed in the Mixxx 2.5 controller list (no per-OS notes)", src: "https://manual.mixxx.org/2.5/en/hardware/manuals.html" },
      "Pioneer DDJ-400": { os: { macOS: "Y", Windows: "Y", Linux: "Y" }, note: "Listed in the Mixxx 2.5 controller list (no per-OS notes)", src: "https://manual.mixxx.org/2.5/en/hardware/manuals.html" },
      "Pioneer DDJ-SB3": { os: { macOS: "Y", Windows: "Y", Linux: "Y" }, note: "Listed in the Mixxx 2.5 controller list (no per-OS notes)", src: "https://manual.mixxx.org/2.5/en/hardware/manuals.html" },
      "NI Traktor Kontrol S3": { os: { macOS: "Y", Windows: "Y", Linux: "Y" }, note: "Listed in the Mixxx 2.5 controller list (no per-OS notes)", src: "https://manual.mixxx.org/2.5/en/hardware/manuals.html" },
      "NI Traktor Kontrol S4 MK3": { os: { macOS: "Y", Windows: "Y", Linux: "Y" }, note: "Listed in the Mixxx 2.5 controller list (no per-OS notes)", src: "https://manual.mixxx.org/2.5/en/hardware/manuals.html" },
      "Numark Mixtrack Pro FX": { os: { macOS: "Y", Windows: "Y", Linux: "Y" }, note: "Listed in the Mixxx 2.5 controller list (no per-OS notes)", src: "https://manual.mixxx.org/2.5/en/hardware/manuals.html" },
      "Numark Mixtrack Platinum FX": { os: { macOS: "Y", Windows: "Y", Linux: "Y" }, note: "Listed in the Mixxx 2.5 controller list (no per-OS notes)", src: "https://manual.mixxx.org/2.5/en/hardware/manuals.html" },
      "Denon DJ MC7000": { os: { macOS: "Y", Windows: "Y", Linux: "Y" }, note: "Listed in the Mixxx 2.5 controller list (no per-OS notes)", src: "https://manual.mixxx.org/2.5/en/hardware/manuals.html" },
      "Hercules DJControl Inpulse 300": { os: { macOS: "Y", Windows: "Y", Linux: "Y" }, note: "Listed in the Mixxx 2.5 controller list (no per-OS notes)", src: "https://manual.mixxx.org/2.5/en/hardware/manuals.html" },
      "Hercules DJControl Inpulse 500": { os: { macOS: "Y", Windows: "Y", Linux: "Y" }, note: "Listed in the Mixxx 2.5 controller list (no per-OS notes)", src: "https://manual.mixxx.org/2.5/en/hardware/manuals.html" }
    },
    "Traktor Pro": {
      "NI Traktor Kontrol S2 MK3": { os: { macOS: "Y", Windows: "Y" }, note: "Windows 11: NI's ASIO driver is blocked; use WASAPI (Exclusive)", src: "https://docs.native-instruments.com/pdf-guides/traktor/TRAKTOR_KONTROL_S2_MK3_Manual_English_1218.pdf" },
      "NI Traktor Kontrol S3": { os: { macOS: "P", Windows: "Y" }, note: "macOS: NI lists the S3 and Traktor Pro 4 separately, without pairing them by OS. Windows: the pairing source is for Traktor Pro 3 on Windows 10", src: "https://support.native-instruments.com/support/solutions/articles/69000879421-i-cannot-find-the-asio-driver-for-my-traktor-kontrol-s2-mk3-s4-mk3-s3-windows-" },
      "NI Traktor Kontrol S4 MK3": { os: { macOS: "Y", Windows: "Y" }, note: "Windows 11: NI's ASIO driver is blocked; use WASAPI (Exclusive)", src: "https://docs.native-instruments.com/pdf-guides/traktor/TRAKTOR_KONTROL_S4_MK3_Manual_English.pdf" },
      "NI Traktor Kontrol Z2": { os: { macOS: "P", Windows: "P" }, note: "Z2 guides cover older TRAKTOR versions, not Traktor Pro 4. Windows 11 driver version not confirmed", src: "https://support.native-instruments.com/support/solutions/articles/69000879503-my-native-instruments-controller-is-not-listed-in-traktor-s-setup-wizard" },
      "Pioneer DDJ-FLX4": { os: { macOS: "Y", Windows: "Y" }, note: "Auto-mapped from Traktor Pro 4.4.0. Microphone needs manual setup", src: "https://support.native-instruments.com/support/solutions/articles/69000879383-configuring-the-microphone-inputs-for-the-ddj-flx4" },
      "Pioneer DDJ-FLX2": { os: { macOS: "P", Windows: "Y" }, note: "Auto-mapped from Traktor Pro 4.4.0. Audio problems on some Windows 11 PCs; no page pairs it with macOS by name", src: "https://support.native-instruments.com/support/solutions/articles/69000879414-what-s-new-in-traktor-pro-play-4-5" },
      "Denon DJ MC7000": { os: { macOS: "P", Windows: "P" }, note: "Needs Denon's Traktor Pro 3 mapping file; no OS stated for it", src: "https://www.denondj.com/downloads.html" },
      "Reloop Buddy": { os: { macOS: "P", Windows: "P" }, note: "Named as Traktor Compatible; NI's per-OS steps are for Traktor Play only", src: "https://support.native-instruments.com/support/solutions/articles/69000879434-traktor-controller-setup-guide" },
      "Reloop Ready": { os: { macOS: "P", Windows: "P" }, note: "Named as Traktor Compatible; NI's per-OS steps are for Traktor Play only", src: "https://support.native-instruments.com/support/solutions/articles/69000879434-traktor-controller-setup-guide" },
      "No controller (laptop keyboard/mouse)": { os: { macOS: "Y", Windows: "Y" }, note: "Built-in sound card is stereo only: no separate headphone cue", src: "https://docs.native-instruments.com/online-guides/traktor-pro-manual/en/setting-up-traktor" },
      "MacBook / MacBook Pro (laptop keyboard/mouse)": { os: { macOS: "Y" }, note: "Built-in sound card is stereo only: no separate headphone cue", src: "https://docs.native-instruments.com/online-guides/traktor-pro-manual/en/setting-up-traktor" }
    },
    "Traktor Play": {
      "Pioneer DDJ-FLX2": { os: { macOS: "Y", Windows: "Y" }, note: "Free Traktor Play, not Traktor Pro. On Windows 11 audio may need WASAPI Exclusive (NI says a fix is coming)", src: "https://www.pioneerdj.com/en/news/2025/ddj-flx2-and-ddj-flx4-support-traktor-play" },
      "Pioneer DDJ-FLX4": { os: { macOS: "Y", Windows: "Y" }, note: "Free Traktor Play, not Traktor Pro. On Windows 11 audio may need WASAPI Exclusive (NI says a fix is coming)", src: "https://www.pioneerdj.com/en/news/2025/ddj-flx2-and-ddj-flx4-support-traktor-play" }
    },
    "Engine DJ": {
      "Denon DJ Prime 2": { os: { Standalone: "Y" }, note: "Standalone only; does not control Engine Desktop (older Denon FAQ)", src: "https://support.enginedj.com/support/solutions/articles/69000809599-denon-dj-prime-2-frequently-asked-questions" }
    }
  },

  // notSupported[software][controller] = { note, src }: explicit negatives only (an official page that says so).
  notSupported: {
    "Serato DJ": {
      "Denon DJ Prime 2": { note: "Denon's support table marks the Prime 2 not compatible with Serato", src: "https://support.denondj.com/en/support/solutions/articles/69000814470-virtual-dj-serato-compatibility-for-engine-hardware" }
    }
  },

  // Controller facts from the controller research agents (hardware side only).
  controllerInfo: {
    "Pioneer DDJ-FLX4": "USB-C, class compliant. Bus-powered from a computer; with a phone it needs a USB power adapter or battery.",
    "Pioneer DDJ-FLX2": "USB-C and Bluetooth LE MIDI, class compliant, bus-powered. Some Android phones can't power it.",
    "Pioneer DDJ-200": "USB-B and Bluetooth. No built-in sound card: audio comes from the phone or computer (split cable included).",
    "Pioneer DDJ-GRV6": "2x USB-C, class compliant. Bus power or 9 V adapter.",
    "Pioneer DDJ-FLX10": "USB-C, AC adapter. Windows driver needed (per Serato).",
    "Pioneer DDJ-FLX6-GT": "USB-B, bus-powered, class compliant. May be phased out in some regions.",
    "Pioneer DDJ-REV1": "USB-B (no hubs), bus-powered, class compliant.",
    "Pioneer DDJ-REV5": "3x USB-C, AC adapter. Windows driver needed (per Serato).",
    "Pioneer DDJ-REV7": "2x USB-B, mains power. Driver needed (sources disagree on macOS).",
    "Pioneer DDJ-RB": "USB bus-powered, one USB cable (USB Type-B port per Serato). 2 channels, 8 pads. Windows driver listed by Pioneer; macOS driver not stated.",
    "Pioneer DDJ-1000": "2x USB-B, AC adapter. Dedicated driver required.",
    "Numark Mixtrack Pro FX": "USB, bus-powered, built-in sound card.",
    "Numark Mixtrack Platinum FX": "USB, bus-powered, built-in sound card.",
    "Numark Party Mix Live": "External power. Works with iOS 12.2+; Windows driver required.",
    "Numark NS4FX": "External 12 V adapter.",
    "Denon DJ MC7000": "Dual USB (two computers). Windows driver needed.",
    "Denon DJ SC Live 2": "Standalone (Engine DJ OS). 12 V adapter. Windows driver needed.",
    "Denon DJ SC Live 4": "Standalone (Engine DJ OS). 12 V adapter. Windows driver needed.",
    "Denon DJ Prime 4+": "Standalone (Engine DJ). USB-B, mains power. Windows driver needed.",
    "Denon DJ Prime Go+": "Standalone (Engine DJ). Battery or 19 V adapter. Windows driver needed.",
    "NI Traktor Kontrol S2 MK3": "Discontinued. Built-in sound card. Needs the power supply when used with an iPad.",
    "NI Traktor Kontrol S3": "Built-in sound card. Needs the power supply when used with an iPad.",
    "NI Traktor Kontrol S4 MK3": "Power supply required (included). Not compatible with iOS.",
    "Ableton Push 2": "Discontinued. Power supply recommended.",
    "Ableton Push 3 (tethered)": "USB-C, 65 W power supply included. Windows drivers come with the Live installer.",
    "Ableton Push 3 Standalone": "Battery (2-2.5 h). Live Intro or higher authorised on the device.",
    "Akai APC40 MKII": "Bus-powered, class compliant.",
    "Akai APC mini MK2": "Bus-powered, class compliant.",
    "Akai APC Key 25 MK2": "Bus-powered, class compliant."
  }
};

if (typeof module !== "undefined") module.exports = DJ_DATA;
