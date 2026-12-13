# DJ setup reference table

Generated from `dj_compat_data.js` (compiled 2026-12-12) by `make_reference.js`. Do not edit by hand: edit the data file (or `reference_conflicts.md` for the notes at the end) and run `node make_reference.js`.

Key: Yes / Partial / Unknown / – (not listed in the data: not supported, not available, or not researched).

## Minimum OS by software

| Software | macOS | Windows | iOS | Android | Linux | Standalone | Source |
|---|---|---|---|---|---|---|---|
| djay | macOS 12 | Windows 10 22H2 | iOS/iPadOS 15 | Android 10 | – | – | https://help.algoriddim.com/user-manual/djay-pro-mac/getting-started/requirements |
| Serato DJ | macOS 12 (inferred) | Unknown | iOS/iPadOS 18.6 (26 recommended) | – | – | – | https://serato.com/dj/for-ios/release-notes |
| Rekordbox | macOS 13 | Windows 10 | iOS/iPadOS 17 | Android 13 | – | – | https://rekordbox.com/en/download/ |
| Ableton Live | macOS 14.8.9 (Live 13) / 11.7.10 (Live 12) | Windows 11 24H2 (Live 13) / Windows 10 22H2 (Live 12) | – | – | – | Push 3 Standalone, Live Intro or higher | https://www.ableton.com/en/shop/live-13/ |
| VirtualDJ | Unknown (VirtualDJ's own pages disagree: macOS 10.14/10.15 vs macOS 12 to 27) | Windows 10 (1709 or later) | – | – | – | – | https://www.virtualdj.com/wiki/Minimum system requirements.html |
| Mixxx | macOS 11 | Windows 10 build 1809 | – | – | Ubuntu 22.04 or later | – | https://mixxx.org/download/ |
| Traktor Pro | 13 Ventura (Traktor Pro 4) | Windows 11 (4.5.1 and later; Windows 10 stays on 4.5.0) | – | – | – | – | https://support.native-instruments.com/support/solutions/articles/69000879296-native-instruments-macos-compatibility |
| Traktor Play | Unknown | Unknown | – | – | – | – | https://docs.native-instruments.com/online-guides/traktor-play-user-guide/en/setting-up-traktor-play |
| Engine DJ | – | – | – | – | – | Engine DJ OS on the unit | https://enginedj.com/hardware |

## djay

| Controller | macOS | Windows | iOS | Android | Note | Source |
|---|---|---|---|---|---|---|
| Pioneer DDJ-FLX4 | Yes | Yes | Yes | Yes |  | https://www.algoriddim.com/hardware |
| Pioneer DDJ-FLX2 | Yes | Yes | Yes | Yes | Listed by AlphaTheta | https://alphatheta.com/en/product/dj-controller/ddj-flx2/black/ |
| Pioneer DDJ-200 | Yes | Yes | Yes | Yes |  | https://www.algoriddim.com/hardware |
| Pioneer DDJ-400 | Yes | Yes | Yes | – | Not on Android list | https://www.algoriddim.com/hardware |
| Pioneer DDJ-REV1 | Yes | Yes | Yes | – | Not on Android list | https://www.algoriddim.com/hardware |
| Pioneer DDJ-FLX6 | Yes | Yes | Yes | Unknown | Android not stated | https://www.algoriddim.com/hardware |
| Pioneer DDJ-REV7 | Yes | Yes | Partial | Unknown | No jog-wheel screens on iOS; Android not stated | https://www.algoriddim.com/hardware |
| Pioneer DDJ-FLX10 | Yes | Yes | Partial | – | No DVS on Windows on Arm; no jog screens on iOS; djay Pro subscription | https://www.algoriddim.com/hardware |
| Pioneer DDJ-GRV6 | Yes | Yes | Yes | Unknown | Listed by AlphaTheta; Android not stated | https://alphatheta.com/en/product/dj-controller/ddj-grv6/black/ |
| Pioneer DDJ-1000 | Yes | Yes | – | – | Not on iOS/Android lists | https://www.algoriddim.com/hardware |
| Pioneer DDJ-800 | Partial | Partial | – | – | No jog screens, some FX missing | https://www.algoriddim.com/hardware |
| Numark Mixtrack Pro FX | Yes | Yes | Yes | – | Not on Android list | https://www.algoriddim.com/hardware |
| Numark Mixtrack Platinum FX | Yes | Yes | Yes | – | Not on Android list | https://www.algoriddim.com/hardware |
| Numark Party Mix II | Yes | Yes | Yes | – | Not on Android list | https://www.algoriddim.com/hardware |
| Numark Party Mix Live | Yes | Yes | Yes | – | Numark also says Android not supported | https://www.algoriddim.com/hardware |
| Numark Party Mix III | Yes | Yes | Yes | Yes |  | https://www.algoriddim.com/hardware |
| Numark MixTrack Go | Yes | Yes | Yes | Yes |  | https://www.algoriddim.com/hardware |
| Denon DJ MC7000 | Yes | Yes | Yes | – | Not on Android list | https://www.algoriddim.com/hardware |
| Denon DJ SC Live 2 | Partial | Partial | Partial | – | Controller screen not supported | https://www.algoriddim.com/hardware |
| Denon DJ SC Live 4 | Partial | Partial | Partial | – | Controller screen not supported | https://www.algoriddim.com/hardware |
| NI Traktor Kontrol S2 MK3 | Yes | Yes | Yes | – | Not on Android list | https://www.algoriddim.com/hardware |
| NI Traktor Kontrol S3 | Yes | Yes | Yes | – | Not on Android list | https://www.algoriddim.com/hardware |
| NI Traktor Kontrol S4 MK3 | Partial | Partial | – | – | Unofficial user-made HID-to-MIDI bridge (beta) only | https://community.algoriddim.com/t/hid-midi-bridge-for-traktor-s4-mk3/43609 |
| No controller (laptop keyboard/mouse) | Yes | Yes | – | – | Pre-cue needs Split Output and a split cable | https://help.algoriddim.com/user-manual/djay-pro-mac/settings/keyboard-mouse |
| iPad (touch, no controller) | – | – | Yes | – | Pre-cue needs Split Output, split cable and PRO | https://help.algoriddim.com/topic/first-steps/audio-setup |
| Android device (touch, no controller) | – | – | – | Yes | Pre-cue needs Split Output, split cable and PRO | https://help.algoriddim.com/topic/first-steps/audio-setup?os=android |
| Numark NS4FX | Partial | Partial | – | – | Numark names djay Pro AI as compatible; neither Numark nor Algoriddim states the OS | https://www.numark.com/product/ns4fx |
| Reloop Mixtour Pro | Yes | Yes | Yes | Yes |  | https://www.reloop.com/reloop-mixtour-pro |
| Reloop Buddy | Yes | Yes | Yes | Yes |  | https://www.reloop.com/reloop-buddy |
| Reloop Ready | – | – | Yes | – | iOS plug-and-play; other platforms not stated by Reloop | https://www.reloop.com/reloop-ready |
| Reloop Mixon 4 | Yes | – | Yes | – | Reloop lists macOS and iOS only | https://www.reloop.com/reloop-mixon-4 |

## Serato DJ

| Controller | macOS | Windows | iOS | Note | Source |
|---|---|---|---|---|---|
| Pioneer DDJ-FLX4 | Partial | Partial | Yes | Serato DJ Lite unlocked free; Pro is a paid upgrade | https://serato.com/dj/hardware/pioneer-ddj-flx4 |
| Pioneer DDJ-FLX2 | Yes | Yes | Unknown | Listed by AlphaTheta; iOS not stated | https://alphatheta.com/en/product/dj-controller/ddj-flx2/black/ |
| Pioneer DDJ-400 | Yes | Yes | Yes |  | https://serato.com/dj/for-ios/release-notes |
| Pioneer DDJ-REV1 | Yes | Yes | Yes |  | https://serato.com/dj/for-ios/release-notes |
| Pioneer DDJ-SB3 | Yes | Yes | Yes |  | https://serato.com/dj/for-ios/release-notes |
| Pioneer DDJ-REV5 | Yes | Yes | Unknown | Listed by Pioneer; iOS not stated | https://www.pioneerdj.com/en-us/news/2023/ddj-rev5-scratch-style-2-channel-performance-dj-controller/ |
| Pioneer DDJ-REV7 | Yes | Yes | Unknown | Listed by Pioneer; iOS not stated | https://www.pioneerdj.com/en/news/2022/ddj-rev7-scratch-style-2-channel-professional-dj-controller |
| Pioneer DDJ-FLX10 | Yes | Yes | Unknown | Listed by Pioneer; iOS not stated | https://www.pioneerdj.com/en-us/product/controller/ddj-flx10/black/specifications/ |
| Pioneer DDJ-FLX6-GT | Yes | Yes | Unknown | Listed by Pioneer; iOS not stated | https://www.pioneerdj.com/en/news/2022/ddj-flx6-gt-4-channel-dj-controller-for-multiple-dj-applications/ |
| Pioneer DDJ-GRV6 | Yes | Yes | Unknown | Listed by AlphaTheta; iOS not stated | https://alphatheta.com/en/product/dj-controller/ddj-grv6/black/ |
| Numark Mixtrack Pro FX | Yes | Yes | Yes |  | https://serato.com/dj/for-ios/release-notes |
| Numark Mixtrack Platinum FX | Yes | Yes | Yes |  | https://serato.com/dj/for-ios/release-notes |
| Numark Party Mix II | Yes | Yes | Yes |  | https://serato.com/dj/for-ios/release-notes |
| Numark Party Mix Live | Yes | Yes | Yes |  | https://serato.com/dj/for-ios/release-notes |
| Numark NS4FX | Yes | Yes | Unknown | Listed by Numark; iOS not stated | https://www.numark.com/product/ns4fx |
| Denon DJ MC7000 | Yes | Yes | Yes |  | https://serato.com/dj/for-ios/release-notes |
| Denon DJ SC Live 2 | Yes | Yes | Unknown | Serato DJ Pro licence included; iOS not stated | http://www.denondj.com/sclive2 |
| Denon DJ SC Live 4 | Yes | Yes | Unknown | Serato DJ Pro included; iOS not stated | http://www.denondj.com/sclive4 |
| Denon DJ Prime 4+ | Yes | Yes | Unknown | Serato DJ Pro in computer mode; iOS not stated | https://www.denondj.com/prime-4-plus |
| Denon DJ Prime Go+ | Yes | Yes | Unknown | Listed by Denon; iOS not stated | https://www.denondj.com/prime-go-plus |
| NI Traktor Kontrol S2 MK3 | Yes | Yes | Unknown | Serato sources conflict on iOS | https://the-drop.serato.com/announcements/a-new-era-of-hardware-support/ |
| NI Traktor Kontrol S3 | Yes | Yes | Unknown | Serato sources conflict on iOS | https://the-drop.serato.com/announcements/a-new-era-of-hardware-support/ |
| Ableton Push / Akai APC (MIDI) | Partial | Partial | Unknown | Generic MIDI mapping only, as a secondary controller | https://support.serato.com/hc/en-us/articles/209377487-MIDI-mapping-with-Serato-DJ |
| No controller (laptop keyboard/mouse) | Yes | Yes | – | Lite Practice Mode: 2 virtual decks | https://serato.com/dj/lite |
| iPad (touch, no controller) | – | – | Yes | Recommended: iPad Air 2020, iPad 2022, iPad M5 2025 | https://serato.com/dj/for-ios/getting-started |
| Pioneer DDJ-FLX6 | Yes | Yes | – | Serato DJ Pro unlocked free with the controller | https://serato.com/dj/hardware/pioneer-ddj-flx6 |
| Pioneer DDJ-1000SRT | Yes | Yes | – | Serato DJ Pro unlocked free; this is the Serato version of the DDJ-1000 | https://serato.com/dj/hardware/pioneer-ddj-1000srt |
| Pioneer XDJ-RX3 | Yes | Yes | – | Serato DJ Pro; OS taken from Serato's Mac and PC download page | https://serato.com/dj/hardware |
| Pioneer XDJ-XZ | Yes | Yes | – | Serato DJ Pro; OS taken from Serato's Mac and PC download page | https://serato.com/dj/hardware |
| Pioneer OPUS-QUAD | Yes | Yes | – | Serato DJ Pro; OS taken from Serato's Mac and PC download page | https://serato.com/dj/hardware |
| Pioneer OMNIS-DUO | Yes | Yes | – | Serato DJ Lite free; Pro is a paid upgrade | https://serato.com/dj/hardware/alphatheta-omnis-duo |
| NI Traktor Kontrol Z2 | Yes | Yes | – | HID mode or Serato DVS needs a full Serato DJ Pro licence | https://serato.com/dj/hardware/native-instruments-traktor-kontrol-z2 |
| Denon DJ MCX8000 | Yes | Yes | – | Serato DJ Pro | https://serato.com/dj/hardware/denon-dj-mcx8000 |
| Denon DJ MC4000 | Yes | Yes | – | Serato DJ Lite free; Pro is a paid upgrade | https://serato.com/dj/hardware/denon-dj-mc4000 |
| Denon DJ MC6000MK2 | Yes | Yes | – | Serato DJ Lite free; Pro needed for HID or DVS | https://serato.com/dj/hardware/denon-dj-mc6000mk2 |
| Reloop Ready | Yes | Yes | – | Serato DJ Lite included; Pro is a paid upgrade | https://www.reloop.com/reloop-ready |
| Reloop Mixon 4 | Yes | Yes | – | Serato DJ Pro (Mac/PC) | https://www.reloop.com/reloop-mixon-4 |

## Rekordbox

| Controller | macOS | Windows | iOS | Android | Note | Source |
|---|---|---|---|---|---|---|
| Pioneer DDJ-FLX4 | Yes | Yes | Yes | Yes | Mobile: USB-C or Bluetooth | https://rekordbox.com/en/support/faq/connecting-to-dj-units/ |
| Pioneer DDJ-FLX2 | Yes | Yes | Yes | Yes |  | https://rekordbox.com/en/support/faq/connecting-to-dj-units/ |
| Pioneer DDJ-200 | Yes | Yes | Yes | Yes |  | https://rekordbox.com/en/support/faq/connecting-to-dj-units/ |
| Pioneer DDJ-GRV6 | Yes | Yes | Yes | Yes | iOS: USB only, channels 1-2. Android: sources conflict on USB-C | https://rekordbox.com/en/support/faq/connecting-to-dj-units-android |
| Pioneer DDJ-FLX10 | Yes | Yes | – | – | Not on mobile list | https://rekordbox.com/en/support/hardware-unlock |
| Pioneer DDJ-FLX6-GT | Yes | Yes | – | – | Not on mobile list | https://rekordbox.com/en/support/hardware-unlock |
| Pioneer DDJ-400 | Yes | Yes | – | – | Not on mobile list | https://rekordbox.com/en/support/hardware-unlock |
| Pioneer DDJ-800 | Yes | Yes | – | – | Not on mobile list | https://rekordbox.com/en/support/hardware-unlock |
| Pioneer DDJ-1000 | Yes | Yes | – | – | Not on mobile list | https://rekordbox.com/en/support/hardware-unlock |
| Pioneer DDJ-REV5 | Yes | Yes | – | – | Not on mobile list | https://rekordbox.com/en/support/hardware-unlock |
| Pioneer DDJ-REV7 | Yes | Yes | – | – | Not on mobile list | https://rekordbox.com/en/support/hardware-unlock |
| Pioneer DDJ-WeGO4 | Yes | Yes | – | – | Not on mobile list | https://rekordbox.com/en/support/hardware-unlock |
| Pioneer DDJ-XP2 | Yes | Yes | – | – | Not on mobile list | https://rekordbox.com/en/support/hardware-unlock |
| No controller (laptop keyboard/mouse) | Partial | Partial | – | – | Keyboard control needs a subscription plan | https://rekordbox.com/en/support/faq/mixpoint-link-7/ |
| iPad (touch, no controller) | – | – | Yes | – | Free Lite Mode is limited | https://rekordbox.com/en/support/faq/about-ios/ |
| Android device (touch, no controller) | – | – | – | Yes | Lite Mode has no cues, loops, EQ or recording | https://rekordbox.com/en/support/faq/about-android |
| Pioneer DDJ-FLX6 | Yes | Yes | – | – |  | https://rekordbox.com/en/support/hardware-unlock |
| Pioneer XDJ-RX3 | Yes | Yes | – | – | All-in-one system; Hardware Unlock | https://rekordbox.com/en/support/link/ |
| Pioneer XDJ-XZ | Yes | Yes | – | – | All-in-one system; Hardware Unlock | https://rekordbox.com/en/support/link/ |
| Pioneer OPUS-QUAD | Yes | Yes | – | – | All-in-one system; Hardware Unlock | https://rekordbox.com/en/support/link/ |
| Pioneer OMNIS-DUO | Yes | Yes | – | – | All-in-one system; Hardware Unlock | https://rekordbox.com/en/support/link/ |

## Ableton Live

| Controller | macOS | Windows | Standalone | Note | Source |
|---|---|---|---|---|---|
| Ableton Push 2 | Yes | Yes | – | Needs Live 9.5+ | https://help.ableton.com/hc/articles/115000036770 |
| Ableton Push 3 (tethered) | Yes | Yes | – | Needs Live 11.3+ (Intro or higher) | https://help.ableton.com/hc/articles/115000036770 |
| Ableton Push 3 Standalone | – | – | Yes | Runs Live on the device; no third-party plug-ins | https://www.ableton.com/en/push/tech-specs/ |
| Akai APC40 MKII | Yes | Yes | – | Dedicated Live controller | https://www.ableton.com/en/products/controllers/ |
| Akai APC mini MK2 | Yes | Yes | – | Needs Live 11.2.7+ | https://support.akaipro.com/en/support/solutions/articles/69000826280 |
| Akai APC Key 25 MK2 | Yes | Yes | – | Needs Live 11.2.7+ | https://support.akaipro.com/en/support/solutions/articles/69000826281 |
| NI Traktor Kontrol S2 MK3 | Partial | Partial | – | MIDI mode and manual mapping only | https://support.native-instruments.com/support/solutions/articles/69000879498-how-to-use-your-traktor-kontrol-device-as-a-midi-controller-with-ableton-live |
| NI Traktor Kontrol S3 | Partial | Partial | – | MIDI mode and manual mapping only | https://support.native-instruments.com/support/solutions/articles/69000879498-how-to-use-your-traktor-kontrol-device-as-a-midi-controller-with-ableton-live |
| No controller (laptop keyboard/mouse) | Yes | Yes | – |  | https://www.ableton.com/en/shop/live-13/ |

## VirtualDJ

| Controller | macOS | Windows | Note | Source |
|---|---|---|---|---|
| Numark NS4FX | Yes | Yes | Numark page names Virtual DJ as compatible | https://www.numark.com/product/ns4fx |

## Mixxx

| Controller | macOS | Windows | Linux | Note | Source |
|---|---|---|---|---|---|
| Pioneer DDJ-FLX4 | Yes | Yes | Yes | Listed in the Mixxx 2.5 controller list (no per-OS notes) | https://manual.mixxx.org/2.5/en/hardware/manuals.html |
| Pioneer DDJ-400 | Yes | Yes | Yes | Listed in the Mixxx 2.5 controller list (no per-OS notes) | https://manual.mixxx.org/2.5/en/hardware/manuals.html |
| Pioneer DDJ-SB3 | Yes | Yes | Yes | Listed in the Mixxx 2.5 controller list (no per-OS notes) | https://manual.mixxx.org/2.5/en/hardware/manuals.html |
| NI Traktor Kontrol S3 | Yes | Yes | Yes | Listed in the Mixxx 2.5 controller list (no per-OS notes) | https://manual.mixxx.org/2.5/en/hardware/manuals.html |
| NI Traktor Kontrol S4 MK3 | Yes | Yes | Yes | Listed in the Mixxx 2.5 controller list (no per-OS notes) | https://manual.mixxx.org/2.5/en/hardware/manuals.html |
| Numark Mixtrack Pro FX | Yes | Yes | Yes | Listed in the Mixxx 2.5 controller list (no per-OS notes) | https://manual.mixxx.org/2.5/en/hardware/manuals.html |
| Numark Mixtrack Platinum FX | Yes | Yes | Yes | Listed in the Mixxx 2.5 controller list (no per-OS notes) | https://manual.mixxx.org/2.5/en/hardware/manuals.html |
| Denon DJ MC7000 | Yes | Yes | Yes | Listed in the Mixxx 2.5 controller list (no per-OS notes) | https://manual.mixxx.org/2.5/en/hardware/manuals.html |
| Hercules DJControl Inpulse 300 | Yes | Yes | Yes | Listed in the Mixxx 2.5 controller list (no per-OS notes) | https://manual.mixxx.org/2.5/en/hardware/manuals.html |
| Hercules DJControl Inpulse 500 | Yes | Yes | Yes | Listed in the Mixxx 2.5 controller list (no per-OS notes) | https://manual.mixxx.org/2.5/en/hardware/manuals.html |

## Traktor Pro

| Controller | macOS | Windows | Note | Source |
|---|---|---|---|---|
| NI Traktor Kontrol S2 MK3 | Yes | Yes | Windows 11: NI's ASIO driver is blocked; use WASAPI (Exclusive) | https://docs.native-instruments.com/pdf-guides/traktor/TRAKTOR_KONTROL_S2_MK3_Manual_English_1218.pdf |
| NI Traktor Kontrol S3 | Partial | Yes | macOS: NI lists the S3 and Traktor Pro 4 separately, without pairing them by OS. Windows: the pairing source is for Traktor Pro 3 on Windows 10 | https://support.native-instruments.com/support/solutions/articles/69000879421-i-cannot-find-the-asio-driver-for-my-traktor-kontrol-s2-mk3-s4-mk3-s3-windows- |
| NI Traktor Kontrol S4 MK3 | Yes | Yes | Windows 11: NI's ASIO driver is blocked; use WASAPI (Exclusive) | https://docs.native-instruments.com/pdf-guides/traktor/TRAKTOR_KONTROL_S4_MK3_Manual_English.pdf |
| NI Traktor Kontrol Z2 | Partial | Partial | Z2 guides cover older TRAKTOR versions, not Traktor Pro 4. Windows 11 driver version not confirmed | https://support.native-instruments.com/support/solutions/articles/69000879503-my-native-instruments-controller-is-not-listed-in-traktor-s-setup-wizard |
| Pioneer DDJ-FLX4 | Yes | Yes | Auto-mapped from Traktor Pro 4.4.0. Microphone needs manual setup | https://support.native-instruments.com/support/solutions/articles/69000879383-configuring-the-microphone-inputs-for-the-ddj-flx4 |
| Pioneer DDJ-FLX2 | Partial | Yes | Auto-mapped from Traktor Pro 4.4.0. Audio problems on some Windows 11 PCs; no page pairs it with macOS by name | https://support.native-instruments.com/support/solutions/articles/69000879414-what-s-new-in-traktor-pro-play-4-5 |
| Denon DJ MC7000 | Partial | Partial | Needs Denon's Traktor Pro 3 mapping file; no OS stated for it | https://www.denondj.com/downloads.html |
| Reloop Buddy | Partial | Partial | Named as Traktor Compatible; NI's per-OS steps are for Traktor Play only | https://support.native-instruments.com/support/solutions/articles/69000879434-traktor-controller-setup-guide |
| Reloop Ready | Partial | Partial | Named as Traktor Compatible; NI's per-OS steps are for Traktor Play only | https://support.native-instruments.com/support/solutions/articles/69000879434-traktor-controller-setup-guide |
| No controller (laptop keyboard/mouse) | Yes | Yes | Built-in sound card is stereo only: no separate headphone cue | https://docs.native-instruments.com/online-guides/traktor-pro-manual/en/setting-up-traktor |

## Traktor Play

| Controller | macOS | Windows | Note | Source |
|---|---|---|---|---|
| Pioneer DDJ-FLX2 | Yes | Yes | Free Traktor Play, not Traktor Pro. On Windows 11 audio may need WASAPI Exclusive (NI says a fix is coming) | https://www.pioneerdj.com/en/news/2025/ddj-flx2-and-ddj-flx4-support-traktor-play |
| Pioneer DDJ-FLX4 | Yes | Yes | Free Traktor Play, not Traktor Pro. On Windows 11 audio may need WASAPI Exclusive (NI says a fix is coming) | https://www.pioneerdj.com/en/news/2025/ddj-flx2-and-ddj-flx4-support-traktor-play |

## Engine DJ

| Controller | Standalone | Note | Source |
|---|---|---|---|
| Denon DJ Prime 2 | Yes | Standalone only; does not control Engine Desktop (older Denon FAQ) | https://support.enginedj.com/support/solutions/articles/69000809599-denon-dj-prime-2-frequently-asked-questions |

## Explicitly not supported

Only pairs an official page says do not work. Everything else missing from the tables above is Unknown, not unsupported.

| Software | Controller | Note | Source |
|---|---|---|---|
| Serato DJ | Denon DJ Prime 2 | Denon's support table marks the Prime 2 not compatible with Serato | https://support.denondj.com/en/support/solutions/articles/69000814470-virtual-dj-serato-compatibility-for-engine-hardware |

## Controller facts

| Controller | Facts |
|---|---|
| Pioneer DDJ-FLX4 | USB-C, class compliant. Bus-powered from a computer; with a phone it needs a USB power adapter or battery. |
| Pioneer DDJ-FLX2 | USB-C and Bluetooth LE MIDI, class compliant, bus-powered. Some Android phones can't power it. |
| Pioneer DDJ-200 | USB-B and Bluetooth. No built-in sound card: audio comes from the phone or computer (split cable included). |
| Pioneer DDJ-GRV6 | 2x USB-C, class compliant. Bus power or 9 V adapter. |
| Pioneer DDJ-FLX10 | USB-C, AC adapter. Windows driver needed (per Serato). |
| Pioneer DDJ-FLX6-GT | USB-B, bus-powered, class compliant. May be phased out in some regions. |
| Pioneer DDJ-REV1 | USB-B (no hubs), bus-powered, class compliant. |
| Pioneer DDJ-REV5 | 3x USB-C, AC adapter. Windows driver needed (per Serato). |
| Pioneer DDJ-REV7 | 2x USB-B, mains power. Driver needed (sources disagree on macOS). |
| Pioneer DDJ-1000 | 2x USB-B, AC adapter. Dedicated driver required. |
| Numark Mixtrack Pro FX | USB, bus-powered, built-in sound card. |
| Numark Mixtrack Platinum FX | USB, bus-powered, built-in sound card. |
| Numark Party Mix Live | External power. Works with iOS 12.2+; Windows driver required. |
| Numark NS4FX | External 12 V adapter. |
| Denon DJ MC7000 | Dual USB (two computers). Windows driver needed. |
| Denon DJ SC Live 2 | Standalone (Engine DJ OS). 12 V adapter. Windows driver needed. |
| Denon DJ SC Live 4 | Standalone (Engine DJ OS). 12 V adapter. Windows driver needed. |
| Denon DJ Prime 4+ | Standalone (Engine DJ). USB-B, mains power. Windows driver needed. |
| Denon DJ Prime Go+ | Standalone (Engine DJ). Battery or 19 V adapter. Windows driver needed. |
| NI Traktor Kontrol S2 MK3 | Discontinued. Built-in sound card. Needs the power supply when used with an iPad. |
| NI Traktor Kontrol S3 | Built-in sound card. Needs the power supply when used with an iPad. |
| NI Traktor Kontrol S4 MK3 | Power supply required (included). Not compatible with iOS. |
| Ableton Push 2 | Discontinued. Power supply recommended. |
| Ableton Push 3 (tethered) | USB-C, 65 W power supply included. Windows drivers come with the Live installer. |
| Ableton Push 3 Standalone | Battery (2-2.5 h). Live Intro or higher authorised on the device. |
| Akai APC40 MKII | Bus-powered, class compliant. |
| Akai APC mini MK2 | Bus-powered, class compliant. |
| Akai APC Key 25 MK2 | Bus-powered, class compliant. |

## Open conflicts

- Serato DJ for iOS and NI S2 MK3 / S3: the iOS hardware page lists them, the v5.0.0 release notes do not. Marked Unknown.
- Rekordbox and DDJ-GRV6 on Android: rekordbox's Android FAQ lists it (USB only, external power needed); AlphaTheta had said USB-C is not available on Android. Marked Yes after the 12 Dec 2026 research.
- DDJ-REV7 driver on macOS: Serato says needed, rekordbox mentions Windows only.
- NI S4 MK3 status: product page says no longer sold, setup guide lists it as current.
- Serato DJ Windows minimum OS: not readable (page blocked), so Unknown.
