# Titan Clash Sandbox

`titan-clash-sandbox.html` is the training ground: **one file that runs on its own** (no game folder needed). Double-click it. It starts as INFERNOTH vs a VALOR dummy; switch who you play (VALOR / VOIDMAW / INFERNOTH) and the dummy in the ⚙ menu, plus each one's loadout (Sandbox 14). Neon City buildings are on (turn them off in ⚙ for empty ground); no people/cars unless you turn them on; no disasters, news or timer.

**Rule:** new moves and mechanics get built and played here first. Only what MajorasPride OKs moves into the real game (`titan-clash.html`). Anything he doesn't like gets thrown out, and the game never had it.

## How it's built
- `sandbox/titan-clash-sandbox.html` = the game code (`game/`) + the test code in `sandbox/src/`, with three.js and the font packed inside. Rebuild it with `python3 sandbox/build_sandbox.py`. Keep it as its own file, separate from the game zip.
- The real game file is never changed by the sandbox build. Settings the sandbox turns off (crowds, disasters) are never saved, so the game isn't affected.
- When a test is approved: move its code from `sandbox/src/` into `game/tools/v8-src/`, run `python3 game/tools/build_v8.py`, then test the game.
- v8.3 (Nov 7, 2026): Sandbox 1 to 12 (VALOR, combat, 1/2/3, water, ultimates, fonts, ult camera, cutscene view) moved into the game. `sandbox/src/` now holds only sandbox-only code: `02-sandbox.js` (test menu, fills in `sbBase`), `03-voidmaw.js`, `05-fullscreen.js`, `07-speed.js`, `08` to `10` (INFERNOTH rework), `11-version.js` (SB_BUILD), `12-loadout.js` and `13-element-looks.js` (Sandbox 14). v8.4: 08 to 10, 12, 13 and 15 moved into the game (`game/tools/v8-src/32-37`). v8.5: 17 to 22 and the limb hits from 23 moved into the game (`game/tools/v8-src/44-50`); `sandbox/src/` keeps 02, 03, 05, 07, 11, `12-sandbox-loadout.js`, `14-meters.js`, `16-ashvin-sandbox.js`, `23-fight-lab.js` (test tools) and `24-compare.js` (on/off switches).

## The settings menu (cleaned up Nov 6, 2026)
On screen during the fight: only the **⚙ SANDBOX** button (top left) and a small damage counter (top right). Tap ⚙ (PC: Tab) to open the settings menu; the fight pauses while it's open.
- **Titans:** YOU and DUMMY, tap to switch who you play and who the dummy is.
- **The dummy:** STAND / BLOCK / FIGHT BACK.
- **Test tools:** SLOW-MO (30% speed), ∞ ENERGY, ∞ HEALTH (refills when it drops low), DAMAGE NUMBERS on/off.
- **Moves:** the move list for whoever you play, with live cooldowns.
- **↺ RESET FIGHT** (both titans back to the start, cooldowns cleared) and **✕ CLOSE** (or tap outside the box).
- Damage counter: combo damage, number of hits and the last move, plus floating damage numbers.

## Feedback (every test)
Feedback is the most important part. After every sandbox test, Claude asks the feedback questions from the Game Plan ("Feedback questions": the core set plus the set for what was built) and logs the answers here before anything moves into the game.

## Sandbox log (newest first)
### Sandbox 34 (Nov 14, 2026, T056): NEON CITY LOOK PASS (Pacific Rim night + Japanese)
Status: **testing** (he reviews at T057). Built by Opus on top of Sandbox 33 (T052) with the T072 voice cast merged in (T051 + T061 + T052 + T072). Code: `src/35-neon-city.js` and `src/35-neon-city-data.js` (made by `tools/neon_city_kit.js`; their own files; hooks only render, makeCity, ckPick, updateProps, propsBlast, updateFX and the ⚙ menu). Build tag: 34.
- His words: "city is looking a little bright aint it? I like it more dark"; 2nd reference: early-2000s night Shinjuku racing-game street. Builds ON TOP of T061: uses its night and titan glow as they are, adds no lights, never brightens the scene.
- **DARKER KIT:** at NIGHT the city kit walls, roofs, roads and street pieces are drawn darker (CITY DARKNESS slider, default 60%). Only while drawing, like T061.
- **SIGNS:** every kit building gets made-up signs (vertical kanji / katakana signs, a lit shop sign over the doors, roof billboards on tall buildings, a station name board on the station). Made-up brands only (RAIJIN RAMEN, KAIJU-PROOF INSURANCE, らーめん, 居酒屋, 電気街 ...). On a damaged building they flicker and sputter.
- **LANE LIGHTS:** glowing dashed yellow centre lines and dim edge lines on the streets near the fight.
- **3 NEW BUILDING TYPES (9 in all):** STATION HALL (big low roof, clock tower, sign board), PAGODA SHOP (five roofs, red lantern trim), ALLEY STACK (narrow stack of tiny shops, awnings, AC units, outside stair). Each has intact, damaged, rubble and pre-broken chunks + hitboxes, same format as the Blender kit.
- **STREET PIECES:** 4 shrines in open lots (each with a torii and two stone lanterns), more torii gates over streets near the plaza, 16 red lantern strings over the narrow streets, 14 parked kei cars. Torii, stone lanterns and kei cars can be picked up and thrown (torii 38 throw damage, stone lantern 24, kei car = car). Shrines and lantern strings get knocked flying when a titan walks through them; torii and stone lanterns tip over.
- **RIVER PIECES:** bridges (two spans) where streets cross the river, up to 4; a titan walking through knocks the spans off. A dam with a lit name board (ネオンダム NEON DAM) where the river leaves the city.
- ⚙ section **NEON CITY (SANDBOX 34)**: NEON CITY LOOK ↻ (off = the Sandbox 33 city, for before/after), SIGNS, LANE LIGHTS, STREET PIECES ↻, CITY DARKNESS slider.
- Tests (headless, `tools/neon_city_test.js`, PC and phone size): 9 kit types in the city; about 210 signs; about 2,400 lane light pieces; street and river pieces placed; no new lights; kit walls darker (same frame); whole picture no brighter than Sandbox 33; shrine, lantern string and bridge break when walked through; a torii can be picked up and thrown; a new building type goes damaged then rubble; menu; no page errors. Not hand-played; frame rate on a real phone not checked.
- Not done (copy from PC): the ToxSam / Polygonal Mind models, Poly Haven HDRIs and Kenney UI pack were not used; the pieces are our own, made in code.
- **Feedback questions for this test:** Dark enough, or darker? Too many signs or too few? Do the lane lights help or distract? Do the shrines, torii and lanterns feel right for Neon City? Should bridges and the dam take damage from beams too?

### Sandbox 33 (Nov 14, 2026, T052): WORLDROOT'S OWN MOVES + HURT LIMBS GET WEAKER
Status: **testing** (he reviews at T057). Built by Opus on top of Sandbox 32 (T061). Code: `src/33-worldroot-kit.js` and `src/34-limb-weakness.js` (their own files; hooks only FP.takeHit, FP.startAtk, FP.update, v8AI, v8UltUpdate and the ⚙ menu). Build tag: 33.
- His answers: Q055 "Yes, rebuild his moves" and Q056 "Yes, hurt limbs get weaker. And have the have recovery unless on realstic mode."
- **WORLDROOT** is now a full titan with two stances (stance button, 8 energy). ROOTWALKER: L L L Branch Swat, Branch Swat, Twin-Branch Hammer (knocks down) · M Root Sweep (long, trips) · H standing Trunk Slam / moving Uproot Charge · Special Root Snare (holds their feet 1s) · 1 Thorn Rain · 2 Bark Shell (3s, half damage, no flinch) · 3 Grove Rise (6s grove: energy and a little health for him, slows the rival). DEEP ROOT (planted: slow, 12% less damage taken, 20% harder hits, energy 1.7x): L L L Vine Lash x2, Vine Pull · M Root Spikes (a line of roots) · H Root Quake (ring) · Special Future Sight (the next hit misses, he steps behind and roots them) · 1 Vine Pull · 2 Sap Mend (heals 7%, broken by a hit) · 3 Grove Rise. Ultimate RAGNAROK BLOOM: rings of roots hold the rival, a great tree bursts up under them (about 46 damage), blossoms heal him a little. CPU: roots in when far, walks out when close, Bark Shell against beams and big moves, Future Sight when rushed, Sap Mend when safe. Numbers in `WR_TUNE`.
- Branch hits use the reach check, not the kit-arm limb check: with the game's poses his kit arms only sweep about 6 units in front of him (too short for long branches). Look again at T057.
- **HURT LIMBS (all titans)**, from the T050 limb damage: hurt arm = hits from that arm do up to 30% less damage and come out up to 30% slower (sword = right arm, staff = both); hurt leg = top walking speed and turning up to 30% slower (a short walk measures about 15% slower because of the Heavy Feel speed-up); hurt head or body = energy charges up to 30% slower. DAMAGED = 40% of the worst amount, BADLY DAMAGED = all of it. Shown by the T050 scorch and the T061 glow flicker. NORMAL: a limb not hit for 4 seconds heals slowly and the scorch and flicker step back. REALISTIC: no healing for the round. Numbers in `LW.tune`.
- ⚙ section **HURT LIMBS (SANDBOX 33)**: HURT LIMBS GET WEAKER, REALISTIC (NO HEALING, default off), TEST: HURT MY ARM / LEG / BODY.
- Tests (headless, `tools/t052_test.js`, PC and phone size): every WORLDROOT attack lands at its range; Bark Shell 44 -> 23 damage; Future Sight dodges and roots; Sap Mend, Grove Rise, ultimate (57 damage); CPU WORLDROOT uses his moves and switches stance; VALOR with a badly hurt sword arm hits 8.0 -> 5.9 and swings 0.40s -> 0.52s; hurt leg walks slower; hurt body charges energy slower; REALISTIC keeps the damage, NORMAL heals it; menu; no page errors. Beam clash and night glow tests still pass. Not hand-played.
- **Feedback questions for this test:** Does WORLDROOT feel slow and heavy but still fun? Is DEEP ROOT worth planting for? Is Future Sight too strong? Are the hurt-limb amounts (30% at worst) too much or too little? Is 4 seconds before healing right?

### Sandbox 32 (Nov 13, 2026, T061): NIGHT-FIGHT GLOW (dark city, glowing titans)
Status: **testing** (he reviews at T057). Built by Opus on top of Sandbox 31 (T051), after the Fable run stalled. Code: `src/32-night-glow.js` (its own file; hooks only render, v8Dress, FP.setGlow, FP.update and the ⚙ menu). Build tag: 32.
- His words: "city is looking a little bright aint it? I like it more dark" and "have our characters have like a glow ... you can see their lights".
- **DARK NIGHT** (NIGHT time of day only; dusk and dawn unchanged): black sky, the moon, sky light and the pink street light drop, lit surfaces get a lower exposure, fog goes dark. The city kit's billboards, shop signs, kanji signs and windows are unlit and not tone mapped, so they stay bright: the light is at street level. Applied only while drawing, so no game code sees changed values.
- **TITAN GLOW**: every titan carries a glow light in its element colour that lights the street and buildings around it; its glow parts (eyes, crystals, fire, visors) are stronger at night; glow dots sit on the outside of its kit parts. Mechs: light strips in their glow colour, a white visor/head light, red (left) and green (right) shoulder running lights that blink. Kaiju: element-coloured vein lights that pulse down the body and tail.
- **REACTS**: brighter while charging or firing a beam, a super or an ultimate; a scorched limb's lights flicker, a badly scorched limb's lights sputter and drop out (T050 limb damage).
- ⚙ section **NIGHT GLOW (SANDBOX 32)**: NIGHT LOOK, GLOW DOTS, LOW (PHONE: bloom and glow lights off, dots stay), NIGHT DARKNESS slider (default 85%), GLOW STRENGTH slider (default 100%).
- Tests (headless, `tools/night_glow_test.js`, PC and phone size): before/after screenshots for VALOR vs INFERNOTH, RAIKOU vs RAGNAVOX, ASHVIN vs WORLDROOT; glow dots and glow light on all six; glow rises while INFERNOTH charges the heat beam; badly scorched arm lights drop out; LOW and darkness 0 turn the lights off; menu; no page errors. Not checked on a real S23 for frame rate.
- Not done: the Poly Haven night HDRIs and Kenney glow sprites are on his PC only (copy from PC); the dots use a small drawn glow sprite. Cel outlines on the city were already there (Sandbox 26). T056 adds the Neon City set pieces on top of this.
- **Feedback questions for this test:** Dark enough, or too dark to read the fight? Are the titans' lights the right amount (too many dots, too few)? Do the blinking running lights fit the mechs? Does it run smoothly on the S23, or does it need LOW?

### Sandbox 31 (Nov 13, 2026, T051): BEAM CLASH + SHIELD SIDESTEP
Status: **testing** (he reviews at T057). Built by Opus on live main dff9f3f (Sandbox 30), after the Fable run for T051 stalled. Code: `src/31-beam-clash.js` (its own file; hooks only FP.updateBeam, FP.update, loop, startRound, sbReset and the ⚙ menu). Build tag: 31.
- When a beam (INFERNOTH's heat beam, RAGNAVOX's element breath, VALOR's dawn cannon, any beam move) is about to hit a titan that can answer it, time slows (the Sandbox 30 side-on beam cut and the 撃 card play on their own) and **BEAM INCOMING!** shows the answers for about one second:
  - **HOLD SHIELD** (hold BLOCK): the shield takes the beam. Small chip damage, the shield bar wears down while the beam lasts and breaks if it runs out (then the beam hits for real). Let go of block and the beam gets through. Wear comes back slowly.
  - **PUSH BACK** (mash ATTACK): a DBZ-style beam struggle with a push bar and a hot clash ball. Win it: VALOR's shield **REFLECTS** the beam back as a shot at the shooter, a blade (RAIKOU, or VALOR without the shield) **BATS IT AWAY** (shooter stunned, loses energy). Lose it: the beam hits. Nobody wins in 3.5 seconds: **STALEMATE**, both knocked back.
  - **SIDESTEP** (DODGE): a 360 spin out to the side (toward the stick if held) with the sidestep slow-mo cut; small damage, the beam misses.
  - No answer in time: the beam hits like before.
- Who can (defaults until he answers at review): every mech with a shield or a blade (VALOR: shield + sword = all three answers; RAIKOU: katana = push or sidestep). Kaiju get the **beam-push counter**: they fire their own beam into it (needs 20 energy). ASHVIN (bow-staff) and anyone flying, grabbed or in a vehicle just take the hit. A building in the way stops the beam first, so no clash.
- The shooter can mash too when the player is the one firing (push back against the dummy).
- ⚙ section **BEAM CLASH (SANDBOX 31)**: BEAM CLASH on/off, KAIJU PUSH-BACK on/off, THE DUMMY ANSWERS WITH (AUTO / HOLD / PUSH / SIDESTEP / NOTHING), TEST: DUMMY BEAMS YOU, TEST: YOU BEAM THE DUMMY.
- Tests (headless, `tools/beam_clash_test.js`): VALOR vs INFERNOTH heat beam with each answer (hold: shield held, 7 damage instead of 34; push; sidestep: 6 damage; no answer: full hit), RAIKOU gets push + sidestep only, dummy VALOR answers the player's beam, kaiju push-back counter, ASHVIN gets no clash; menu buttons; no page errors. Not hand-played: the timing (one second to answer, mash speed) needs his hands on it.
- Not done: Kenney Particle Pack sprites and Sci-fi / Impact sounds are on his PC only (copy from PC); this build uses the game's own sparks and sounds.
- **Feedback questions for this test:** Is one second enough time to pick? Is the push too easy or too hard to win by mashing? Should the reflect be a full beam back instead of a shot? Should ASHVIN (or every mech) get a sidestep too? Is the slow-mo too slow or too long?

### Sandbox 28 to 30 (Nov 13, 2026, T053, T054, T055): weather in the 3D world, FX kit, game feel + sound, cinematic moves
Status: **testing** (he reviews at T057). Built on Sandbox 27 (T050). Each part is its own file with small hooks, so Fable's T051 (beam clash) and T061 (night glow) stack on top cleanly. Build tag: 30.
- **Sandbox 28, weather (T053, `src/28-weather-fx.js`, `src/28-bloom-lib.js`).** His fix: "can we fix the overlay of weather??" The flat lens layer is gone (⚙ OLD LENS OVERLAY brings it back to compare). Rain, snow, ash, embers and sand now fall through the 3D city, are lit by the nearest neon signs, splash on the ground and on the titans, and never cover the HUD or menus. 13 weathers: clear night, rain, thunderstorm (strikes hit the tallest building nearby or a titan for 2% health), fog bank, snow and blizzard (slower footing, icy slide), sandstorm, heatwave haze (fire hits +8%, water -8%), typhoon wind (pushes shots and debris), volcanic ash, INFERNOTH fire sky (embers, fire +10%), RAGNAVOX storm sky (green strikes that never hit RAGNAVOX), and BRIGHT FOG / NEON HAZE (option, off by default). Each round: FIXED, ROUND BY ROUND, RANDOM or KAIJU WEATHER. Time of day: NIGHT (default, never brightened), DUSK, DAWN. Wet and icy roads show neon reflection streaks. STRENGTH slider. FX kit: one hit set per element (fire, water, ice, lightning, grass, dark, sound) on every landed hit, beam cores (`FXK.beam`), sword trails on sword moves, spell circles with runes under ultimates and supers, TEST buttons in ⚙. Neon bloom (three.js r128 UnrealBloomPass, MIT; BLOOM switch). three.quarks and pmndrs postprocessing need a newer three.js than the game's r128, so the same jobs use r128's own bloom and small shader particles. HDRIs and the Kenney Particle Pack are on his PC only: sprites are drawn in code.
- **Sandbox 29, game feel + sound (T054, `src/29-game-feel-sound.js`, `src/29-sound-data.js`).** On top of Heavy Feel: a hit sound per kind (metal clang on mechs, thud on kaiju, sword slash, beam hit, blocked hit) scaled by hit weight, debris off mechs and kaiju, one layered roar set per kaiju (RAGNAVOX's three heads a beat apart), servo whirr and step clank for the mechs, 14 voice lines with captions (news crew, citizens, ultimate callouts, an old-time newsreel set for OLD SCHOOL). Voices made offline with Kokoro TTS (Apache 2.0); sound effects are made in code. ⚙ GAME FEEL + SOUND: six switches, TEST, volume.
- **Sandbox 30, cinematic moves (T055, `src/30-cinematic.js`, `src/30-cinematic-data.js`).** Kanji title cards that brush on in stroke order for ultimates and supers (each titan has its own kanji; stroke data KanjiVG by Ulrich Apel, CC BY-SA 3.0, credited in ⚙), slow-mo side-on cuts with black bars on big launches and near-KO hits, a K.O. finisher orbit, a head cut-off finisher when VALOR or RAIKOU lands the K.O. (head comes back next round), freeze + camera punch on throws, and a CH7 chopper aftermath shot. `cineCut(kind,a,b)` is ready for T051's beam clash and sidestep. ⚙ CINEMATIC: six switches and six TEST buttons.
- Tests (headless): all 13 weathers run with no page errors, lens layer off, splashes and reflections on; all six titans start; kit hitbox test still passes; each sound type plays and the voices decode; title card, head cut-off and aftermath shot checked on screenshots. Not hand-played and not listened to by ear yet.
- **Feedback questions for this test:** Does the rain feel part of the city now? Is any weather too thick to read the fight? Is the bloom too strong? Do the hit sounds and roars fit each titan? Are the title cards and slow-mo cuts too often?

### Sandbox 27 (Nov 13, 2026, T050): kit bodies for the core six
Status: **testing**. Code: `sandbox/src/27-kit-bodies.js` + `27-kit-bodies-data.js` (written by `sandbox/tools/kit_bodies_data.py` from the kit json files). Sandbox only, the game keeps the old bodies.
- VALOR, ASHVIN, RAIKOU (mech kit), INFERNOTH (kaiju kit, crystal back), RAGNAVOX (hydra kit: three heads, wings as arms) and WORLDROOT (tree shepherd kit, great oak) are rebuilt from the Blender kits. The old joints stay, so every move, pose and ultimate drives the new body: the old shapes are hidden, each joint moves to the kit's plug, and the kit part hangs on that joint.
- Weapons kit: VALOR holds the kit great sword and kite shield, RAIKOU the kit katana. ASHVIN keeps the bow-staff (the weapons kit has no staff).
- **KIT HITBOXES:** every kit part brings its hitbox. A limb hit (claw, fist, foot, jaw, tail, sword, staff) lands only if it sweeps through one of the rival's part boxes. Beams, stomps and other no-limb moves keep the old check.
- **LIMB DAMAGE:** the damage of a hit is counted on the part it landed on (head, body, each arm or wing, each leg, tail). At 10% of the titan's health on one part it looks scorched, at 22% badly scorched, with sparks and a callout. Looks only: no stat changes yet (T052 decides what a hurt limb does).
- ⚙ section **2.0 KIT BODIES**: KIT BODIES ↻ (off = the old bodies), KIT HITBOXES, LIMB DAMAGE, SHOW KIT HITBOXES (yellow limbs, red head, blue body).
- RAIKOU, RAGNAVOX and WORLDROOT can be picked as YOU or DUMMY in the sandbox (still hidden / off the roster in the game). WORLDROOT has his new body but no move kit: he uses the basic kaiju attacks.
- Sandbox 26 (Neon City kit test, branch city-kit-test) is merged in under this build.
- Headless test: all six build with no page errors; a limb hit landed on a kit box of each of the six; far swings (distance 30) miss; KIT BODIES off brings the old bodies back. Builds chosen: VALOR = Vanguard sheet and colours, ASHVIN = Falcon sheet in his own colours, RAIKOU = knight torso + layered shoulders in his own colours, INFERNOTH / RAGNAVOX / WORLDROOT = the kit's own builds and colour schemes.
- Not done: RAGNAVOX's side heads do not bite or turn (only the centre head is on the head joint); VALOR's rifle and thrown shield keep their old look; kit poses (the kit's own stance angles) are not used, the game's poses drive the parts; no pods or cannons.

### Sandbox 25 (Nov 13, 2026): HEAVY FEEL ("make them feel bigger")
MajorasPride wanted to feel the punches: giants carrying their mass, bigger and not faster than normal fighters. References: Pacific Rim (thrown through buildings, sent flying), Attack on Titan, Transformers, early Hunt: Showdown ("slow yet impactful"), Elden Ring. He picked all four feel parts, all four fight tools (next build) and "a bit slower". File: `src/25-heavy-feel.js`. Every part has its own switch in ⚙ > HEAVY FEEL (NEW), plus ALL OFF / ON to compare.
- **HIT WEIGHT:** lights get a short freeze and a small shake, heavies and enders a long freeze and a big shake (lights 0.035s, heavies up to 0.26s; tested: INFERNOTH's jaw grab went from 0.06s to 0.25s). Heavies do +15% damage and push 20% farther, lights do -15%.
- **WIND-UP:** heavies take ~40% longer to come out (mediums ~18%), with a lean back before the hit and a lean in after it. A whiffed heavy recovers 25% slower, so it can be punished.
- **MOMENTUM:** titans speed up and slow down, turn slower, and walk 15% slower. Footsteps puff dust and thump; jump landings shake the ground and leave a ring.
- **SENT FLYING:** big launches, wall splats and through-the-wall crashes get a short slow-mo. A titan skidding from a hit leaves a dust trail.
- **CAMERA + RUMBLE:** a quick zoom on heavy hits, a phone buzz (Android), and a deep bass boom on heavies.
- **BIGGER:** a lower, over-the-right-shoulder camera that looks up at the titans, with a slightly narrower view. Buildings tower, and the rival stays in view.
- Not in this build: the balance numbers need a CPU vs CPU check before anything moves into the game.
- **Next (already picked):** Titan Impact (armored heavy, wall-splats near buildings), Brace + Clash (perfect-block slow-mo, heavies colliding), Lock-up + wrestling throws, buildings/cars as weapons, missiles (light chip/pressure only: punches and powers stay the real damage), Elden Ring-style stance break (keep hitting hard, they stagger open for a critical).
- **Feedback questions for this test:** Do heavies feel heavy now, or is the freeze too long? Is walking too slow or too floaty? Do footsteps and the bass get annoying? Does the BIGGER camera feel huge, and can you still see the rival on your phone? Is the slow-mo on crashes too much?

### Sandbox 20 (Nov 8, 2026): everything moved into the game (v8.5) + on/off switches
- MajorasPride: put everything we did into the main game. The game never has more than the sandbox; the sandbox has everything the game has, with switches to turn things off, and all new work starts here.
- Moved into the game as `game/tools/v8-src/44` to `50`: fluid motion (was 17-motion), lock-on flash + roomier city (18), MAGMA SURGE (19; old Magma Wall archived in `game/archive/titan-clash-magma-wall-archive.js`), camera views (20), flow / hit-pause (21), the new VALOR model (22), LIMB HITS (from 23-fight-lab). Status of Sandbox 17 to 19: **in the game (v8.5)**.
- New ⚙ section **IN THE GAME SINCE v8.5**: FLUID MOTION, LIMB HITS, HIT-PAUSE FIX, LOCK-ON FLASH, NEW VALOR ↻, ROOMY CITY ↻ (↻ restarts the fight). All on by default; tap to turn one off and compare. Code: `sandbox/src/24-compare.js`. MAGMA SURGE has no switch (the old wall is archived).
- Sandbox-only now: the test menu (02), VOIDMAW (03), fullscreen (05), speed (07), build tag (11), loadout menu (12), meters (14), ASHVIN sandbox bits (16), the Fight Lab test tools (23: hitbox view, frame data, move map, phone readout) and the switches (24).

### Sandbox 19c (Nov 8, 2026): phone, one tiny faded line
- MajorasPride: still in the way, "a lot smaller and faded". On any touch screen the box is now one tiny line (e.g. "8 DMG · 1 HIT · Claw 18f -14"), 60% faded, on the left under ARMOR / RAGE, and it fades out 1.5s after the last hit. His screenshot still showed build 19, so his phone may also have had the old copy cached.

### Sandbox 19b (Nov 8, 2026): phone, damage box out of the way
- MajorasPride (phone screenshot): the damage / frame data box covered STANCE / SUPER / LOCK. On phone it now sits small on the left under ARMOR / RAGE (no background), skips the move-name line, and fades out 1.5 seconds after the last hit. PC unchanged.
- Feedback on Sandbox 19: limb hits "feel good"; he expects the moves need another rework to fit them.

### Sandbox 19 (Nov 8, 2026): FIGHT LAB (limb hits, hitbox view, frame data, move map)
Status: **testing**. Feedback: waiting. Code: `sandbox/src/23-fight-lab.js`. Sandbox only, the game is unchanged.
Ideas come from four open-source fighting projects studied on Nov 8 (rebuilt in our own code, nothing pasted in): Fray (Godot combat framework, MIT), Mugen3D (3D fight engine, MIT), ThirdPersonSmashDemo (MIT), fighting-game-prototype (three.js, no license, ideas only). Credit Fray, Mugen3D and ThirdPersonSmashDemo in the credits if any of this moves into the game.
- **LIMB HITS (⚙ → TEST TOOLS, on by default):** claws, fists, feet, jaws, tails, VALOR's sword and ASHVIN's staff have hit points that move with the animation. A hit only lands if that part sweeps through the rival during the move's active window. Before, most melee was "rival is in a cone in front of me", and many moves kept checking until the move ended, so late hits landed after the swing was over. Moves with no body part (beams, stomps, AoE magic) keep the old check. Move-to-part list: `LAB_LIMB` in the code.
- Headless test (dummy standing, 2 tries per distance): close and mid range hit the same as before; the far edge is shorter now (INFERNOTH Claw and ASHVIN light reach about 13 instead of about 16; VALOR's medium about 10 instead of about 13). That is the honest reach of the animations. If it feels too short, longer swings are the fix, not a bigger cone.
- **HITBOXES (⚙):** blue wire cylinders = where each titan can be hit (flash white on a hit); dots = the hit points on the body, red while that part is active; red wedge = an old-style cone check.
- **FRAME DATA (⚙ menu section + a line under the damage counter):** measured live: startup, total length, and advantage on hit and on block in frames (60 = 1 second, + = you act first). First reading: INFERNOTH Claw 18f startup, 32f total, -14 on hit (the light-stun rule means light hits leave the rival free, so the string has to keep going).
- **MOVE MAP (⚙ menu section):** every move-to-move cancel you do is written down (route, how many times, on hit or on whiff), so we can see the combo routes each titan really has.
- Next steps from the study (not built yet): one data card per move (startup/active/recovery/damage/stun numbers in one table instead of spread through the code), split hit-pause (attacker and victim freeze for different times instead of slowing the whole game, Mugen3D style), block details (chip damage, block slide, blockstun per move), the stick direction choosing the move (Smash demo), behavior trees for the CPU.

### Sandbox 18 (Nov 8, 2026): new VALOR model, Gunpla-kit style
Status: **testing**. Feedback: MajorasPride loved the test page ("perfect, marvelous"); in-fight feedback waiting. Code: `sandbox/src/22-valor-kit.js`. Sandbox only, the game keeps the old VALOR.
- VALOR's body is rebuilt like a Gundam model kit: dark metal inner frame (joints, bones, pistons) with white / blue / gold armor plates on top, vents, bolts, ear sensors, V-crest, curled fingers, back thrusters. Regular shading (no cel shade on the test page).
- Same joints as before (torso, head, arms, elbows, hands, legs, knees), so every move, pose, ultimate and the fluid motion still work; only the joint spots moved to fit the new body.
- New sword (wrapped grip, winged gold guard, water glow) and kite shield (gold rim, rivets, wave emblem) on a forearm mount; the thrown shield is the kite shield too.
- Test page (spin, T-pose, Build it! kit animation, frame/exploded views): https://claude.ai/artifact/GiEm3sGoyS6YuFcNMio8AC
- Next idea (asked, not built): INFERNOTH gets the same treatment with a marine iguana look (so he isn't a Godzilla copy).

### Sandbox 17c (Nov 8, 2026): camera button = just the emoji
- MajorasPride: just the emoji, to the left (his pick: left of ⚙ SANDBOX). The 🎥 has no circle or background now and sits first in the top-left row; ⚙ SANDBOX and FULLSCREEN slide right to make room.

### Sandbox 17b (Nov 8, 2026): small camera button
- MajorasPride: the camera angles are great, the button was massive on phone. Now a small round 🎥 icon right next to FULLSCREEN (no name on it); the view's name still shows for 1 second when you tap it.

### Sandbox 17 (Nov 8, 2026): fluid motion, MAGMA SURGE, camera views, roomier city, lock-on flash
Status: **testing**. Feedback: waiting. Code: `sandbox/src/17-motion.js`, `18-lock-flash.js`, `19-magma-surge.js`, `20-cam-views.js`, `21-flow.js`. Sandbox only (except the two game changes in v8.4.7 below).
- **Fluid motion (Soul Calibur style)** for every titan: joints are springs (hips and legs lead, arms and head follow a beat behind and settle), every move is retimed into wind-up, snap, impact hold and ease-out (the hit still lands at the same moment), a living fighting stance (bent knees, breathing, weight shift), walk sway and lean into turns, tails drag behind turns, and real body hit reactions. ⚙ → MOTION: NEW / OLD to compare. Cutscenes keep their own poses.
- **Less hit-pause pile-up:** the balance test found the game frozen in hit-pause 12% to 55% of busy fights. Each pause is shorter now, and pauses close together shrink.
- **No auto Combo Breaker** (MajorasPride). The other anti-stun-lock rules stay.
- **MAGMA SURGE** replaces INFERNOTH's Magma Wall (MELTDOWN medium): a rolling lava wave that knocks them down, eats small shots (Hot Blood: each one fills rage) and leaves burning ground.
- **🎥 CAM button** (PC: C): flips views mid-fight: TITAN CAM → ACTION CAM (over the right shoulder, crosshair, your titan strafes and faces where you aim) → OVER THE SHOULDER → FREE BEHIND → FIXED → NEWS CAM.
- **Lock-on:** the red diamond and LOCK-ON tag show for 1 second, then fade; the lock stays on.
- **Roomier Neon City:** checkerboard layout, about 84 buildings instead of about 194 (about 36 instead of 84 near the fight).
- Game v8.4.7 (also here): RAIKOU and RAGNAVOX hidden until their reworks (code kept, `TITAN_HIDDEN` in `38-titan-status.js`).

### Sandbox 16b (Nov 7, 2026): rebuilt with v8.4.6 (RAGNAVOX marked NEXT UP on the select screen)

### Sandbox 16 (Nov 7, 2026): the twins moved into the game (v8.4.5)
- ASHVIN's kit and look moved to `game/tools/v8-src/42-43`, and the combo feel fix (`41-combo-feel.js`) is in the game too. They're still here (the sandbox is built from the game). `sandbox/src/16-ashvin-sandbox.js` keeps only the sandbox parts.
- Combo feel: tiny hit-pause and a visible flinch on every hit (no extra stun); whiffed lights cancel sooner; tag cut-ins count as landed so the combo keeps going; Sun's cut-in pops them up close instead of blasting them away.

### Sandbox 15g (Nov 7, 2026): the sun in the style of his reference
- **Feedback:** MajorasPride: "That's perfect." (sun symbol approved)
- MajorasPride didn't like the crowned cartoon face; picked "match your picture's style". Our own drawing in that mood: black wavy flame rays on a glowing cream-gold sunburst with fine radial lines, a dark ring with a white triangle border, and a dark bearded face drawn in pale strokes with glowing white eyes and a white star for the third eye, plus speckle grit. The rays still draw in with the air strikes; the ring and face appear at the end.

### Sandbox 15f (Nov 7, 2026): a godly sun
- MajorasPride: "more godly". Divine, not monstrous: a stern face with glowing white eyes, a shining star for the third eye, a jeweled crown, ruby earrings, a long curled beard and mustache, a firm closed mouth, golden-white light and thin light beams between the flames.

### Sandbox 15e (Nov 7, 2026): an angry sun god
- MajorasPride: the sun face looked too happy, make it god anger. Now a wrathful sun god: furrowed brows, glowing white eyes, an open third eye, a stern mouth with clenched teeth, a sweeping mustache and a beard of flames; darker red-orange colors (Lightning pair: gold and violet).

### Sandbox 15d (Nov 7, 2026): sun symbol polish
- The sun's flame rays are smooth, tapering flames (they looked zigzag), the symbol sits higher so its face shows above the rival, and the glow behind it is softer (it read as a brown disc).

### Sandbox 15c (Nov 7, 2026): the twins' look
Code: `sandbox/src/17-ashvin-look.js`.
- **Swings:** painted staff ribbons from both ends of the bow-staff, in the fighting twin's element, with VALOR's ink outline (FIRE gold to red, ICE white to icy blue, LIGHTNING yellow with a flickering violet edge, WATER VALOR's blue). Hits, spins, slams, waves, spikes, tag cut-ins and the Flame Dash use the same painted splashes and curls (new ICE textures with frost sparkles).
- **SOLAR MANDALA:** the rune is now a sun (MajorasPride's reference: a sun with flame rays and a face; ours is our own drawing): wavy flame rays that appear with each air strike, then a ring with a triangle border and a face (15g: black flame rays and a dark god face, in the style of his reference).
- **TOTAL ECLIPSE:** the camera pulls way back, and a black moon with a glowing blue corona hangs in the sky.
- Light and spin reach fixed (they missed at normal range).

### Sandbox 15b (Nov 7, 2026): twin ultimate colors
- Ice is a real icy blue now (it read as white). Runes, beams and the ice pillar keep their colors instead of washing out to white. Sun's aura in TOTAL ECLIPSE is a smaller glow (it was a big tan ball), the combined beam is wider, and the crash dust is smaller.

### Sandbox 15 (Nov 7, 2026): ASHVIN, the twins
Status: **testing**. Code: `sandbox/src/16-ashvin-twins.js`. Sandbox only. Plan: Game Plan > Ideas Inbox > ASHVIN rework (voice call, Nov 7).
- Pick ASHVIN in ⚙ → TITANS (YOU or DUMMY). Two stances, one twin each: **SUN** (he: fast, fiery, buffs himself) and **MOON** (she: slower, harder hits, waves and curses). One bow-staff, held in the middle; Sun holds it in his right hand, Moon in her left. STANCE swaps twins faster and cheaper than other titans.
- **Element pairs** (⚙ LOADOUT → ELEMENT): DEFAULT / FIRE + ICE / LIGHTNING + WATER. Same moves, the element changes. Ice (new, ASHVIN only) slows. Water soaks, and a soaked rival takes +25% from Sun's lightning.
- **Tag-swap strings:** L L H or M H ends with the other twin cutting in. Moon cuts in with a staff spin + cold wave that shoves them back; Sun cuts in with a Dragon Ball style fire burst.
- **SUN:** L L L staff combo · M spinning staff · H flame slam · SPECIAL sun rune (armed after a moment, big flame blast when stepped on) · 1 Blaze Up (faster attacks 6s) · 2 Flame Dash (fire trail) · 3 Solar Flare (blinds them and knocks off their lock-on) · GRAB pole-vault over them, then a fire blast.
- **MOON:** L L L heavy staff · M frost wave · H ice spike under them · SPECIAL curse rune (slow + damage over time) · 1 Hex (+25% damage taken, 5s) · 2 Frost Prison (rooted 1.6s) · 3 Drain (steals energy 5s) · GRAB head tap, ice birdcage, wave blast.
- **SOLAR MANDALA** (Sun ultimate, rush in): launches them sky-high, 8 air strikes draw a giant sun rune behind them, slams them down, then both twins fire one combined beam that blasts them across the city. "THE SUN NEVER SETS ON US!" / "TWO HALVES, ONE SKY!"
- **TOTAL ECLIPSE** (Moon ultimate, aimed): the world goes pitch black and only her moon rune glows; an ice pillar launches them, Sun leaps up glowing like the sun and spikes them down (leaves the curse). "NIGHT FALLS... FOR YOU." / "SLEEP UNDER OUR ECLIPSE."
- Damage numbers: orange while Sun is fighting, icy blue for Moon.
- Numbers are first guesses (to tune from feedback). ASHVIN's old ability tree still shows on the select page; his paths come with the loadout pass.

### Sandbox 14g (Nov 7, 2026): rebuilt with the game's v8.4.4
- Phone: the armor/rage and KO meters are one-line rows on the left under the health bars; nothing covers the joystick or buttons.

### Sandbox 14f (Nov 7, 2026): rebuilt with the game's v8.4.3
- Titan Core fires the real ultimate; phone HUD fixes (KO bar, rival armor/rage bars). The KO bar CSS moved from `14-meters.js` into the game.

### Sandbox 14e (Nov 7, 2026): rebuilt with the game's v8.4.2
- VALOR's and INFERNOTH's moves break buildings again (they never hit buildings since the new kits). Comes from the game fix, `game/tools/v8-src/39-building-hits.js`.

### Sandbox 14d (Nov 7, 2026): rebuilt with the game's v8.4.1
- Same sandbox, rebuilt from v8.4.1 (the select screen's who's-next tags and the VOIDMAW coming-soon card). VOIDMAW is still playable here from ⚙ → TITANS.

### Sandbox 14c (Nov 7, 2026): VALOR's and INFERNOTH's work moved into the game (v8.4)
- The INFERNOTH rework (Sandbox 13 to 13g) and the loadout rework (Sandbox 14, 14b) are in the real game now. They're still in the sandbox too (it's built from the game), so VALOR and INFERNOTH stay as test titans and dummies.
- `sandbox/src/` keeps only sandbox things: the ⚙ menu, VOIDMAW, fullscreen, speed, the build tag, the ⚙ LOADOUT picks (`12-sandbox-loadout.js`) and METERS (`14-meters.js`).

### Sandbox 14b (Nov 7, 2026): bug fixes, METERS tool, loadout page follows the element
Status: **testing**. Code: `sandbox/src/14-meters.js`, `sandbox/src/15-loadout-page.js` (+ two game fixes, v8.3.1).
- **Fixed (also in the game, v8.3.1):** the heavy button stayed "KO!" after switching away from VALOR; buildings smashed while a cutscene hid them came back as ghosts.
- **⚙ → METERS:** NORMAL / ALWAYS FULL / OFF for INFERNOTH's rage and VALOR's KO Punch meter (you and the dummy). ALWAYS FULL rage means no stance switching (rage rule). SUPERS READY no longer fills VALOR's KO meter (that's why his bar always looked full; VALOR has no rage, that bar is his KO meter).
- Phone: VALOR's KO bar sits where INFERNOTH's armor/rage bars go, on one line (it covered the path card).
- **Rage check:** it works, but only fills from damage taken (about 22% of his health in BRAWLER, 15% in MELTDOWN), so it never fills against a STAND dummy.
- **Titan file page (ABILITIES & LOADOUT):** the path upgrades are worded for the picked element (names stay the same); the ELEMENT line says what it does, what it beats and how this titan looks in it; the FOCUS line lists the move swaps instead of the old +15%.
- Still to fix (found, not done): that page lists old ultimate names (LAST STAND: SHIELD OF DAWN, CORE MELTDOWN) and VALOR's heavy as "Heavy".

### Sandbox 14 (Nov 7, 2026): loadout rework for VALOR and INFERNOTH
Status: **testing**. Code: `sandbox/src/12-loadout.js`, `sandbox/src/13-element-looks.js`. Sandbox only. Plan: Game Plan > Ideas Inbox > Loadout rethink.
- **⚙ menu → LOADOUT:** PATH, FOCUS and ELEMENT for you and the dummy. Every pick starts on **DEFAULT** (the titan's normal setup), so players don't see which one was the original. Changing a pick restarts the fight. New test tool: **ALL UPGRADES** (all 3 at once).
- **Paths:** VALOR = SENTINEL / COMMANDER, INFERNOTH = MAGMA HEART / NUCLEAR BREATH. Every upgrade works in both stances, on a different move in each (full list in the Game Plan). The 1st upgrade is there from the start; the 2nd and 3rd unlock from goals (VALOR: blocks/slips, big hit on the shield, combos, people saved; INFERNOTH: armor shrugs, rages, big hits taken, buildings destroyed, burn time). From round 2 on everyone has all 3. Card top right (phone: one line at the bottom) shows the path, the upgrades and the next goal.
- **Focus = move swaps:** HYBRID = the kit as it is. VALOR MELEE: Shield Rush (Sword & Shield special), Tidebreaker (3). VALOR RANGED: Water Cannon Punch (Brawler special), Tide Lance (1). INFERNOTH MELEE: Searing Jaws (MELTDOWN special), Lava Charge (MELTDOWN 1). INFERNOTH RANGED: Fault Line (BRAWLER special), Boulder Toss (BRAWLER 1).
- **Elements:** Fire = 3 heat then a 3s burn (never a stun). Water = 2s slow, heals only standing in a river. Lightning = every 5th hit in a row shocks and zaps the nearest building. Matchups: Water burns for half as long and clears the Fire titan's heat; a burning Lightning titan loses its shock count; Lightning shocks Water every 4th hit.
- **Element looks (full swap):** VALOR in Fire = painted flame curls, ember bursts, fire rings, flame ribbon; Lightning = painted bolts, spark stars, jagged purple-edged ribbon. INFERNOTH in Water = blue to cyan rage glow, water splashes and rings instead of lava; Lightning = purple to white glow, plasma, zaps, lightning strikes in LAVA DOMAIN. Ultimate names stay the same.
- **Fixes:** Fury maxes out at +10% (was +30%). The CPU always gets a real element. Water no longer heals in rain.
- Not in the game's select screen yet; that comes when it moves into the game (with the DEFAULT option there too).
### Sandbox 13g (Nov 7, 2026): LAVA DOMAIN as one continuous beam, longer cutscenes
- LAVA DOMAIN: one continuous high-heat beam from his mouth (white-hot core, blue-white plasma glow, hotter than his orange special beam). It pins them and pushes them back, slowly tilts up carrying them, flings them off the top, and keeps going into the sky. Then 15s of lava rain.
- INFERNOTH's cutscenes are longer (slower slow-motion, more time for the beam pin and rise and for GROUND ZERO's build-up).

### Sandbox 13f (Nov 7, 2026): KING without buildings, cleanup, build tag
- KING: the tail WHACK now sends them flying in an arc across the city and they crash down (no flying through buildings, since smashed buildings still showed).
- The old climb-slam KING he saw was a cached old copy (GitHub Pages takes a few minutes, and browsers keep old copies). The sandbox now shows its build (e.g. "SANDBOX 13f") in the bottom-right corner and the ⚙ menu.
- Cleanup: the never-used old VALOR ultimate versions and the WORLDROOT leftovers came out of the code into game/archive/ (titan-clash-old-valor-ults-archive.js, titan-clash-worldroot-archive.js). No change to how anything plays.

### Sandbox 13d (Nov 7, 2026): new KING ultimate
Status: **testing**. Code: `sandbox/src/09-infernoth-meltdown-ults.js`. Sandbox only.
- MajorasPride didn't like the skyscraper climb ("looks funny"). New KING: charge, jaw grab and shake, toss them straight up super high, a batter's wind-up while they fall (back turned, tail cocked), then a tail WHACK that sends them tumbling through three buildings (it picks the direction with the most buildings). "THIS IS MY LAND." / "BOW TO YOUR KING."

### Sandbox 13c (Nov 7, 2026): lava that looks like lava, no more "same pose"
Status: **testing**. Code: `sandbox/src/09-infernoth-meltdown-ults.js`, `sandbox/src/10-poses-all.js`. Sandbox only.
- **Lava:** falling lava is now molten rocks that drop from the sky onto a glowing shadow, splash, and leave a pool that cools from orange to dark red (no more glowing beams). Eruption, burrow and volcano leap are lava fountains. Spit drips.
- **LAVA DOMAIN:** the beam comes out of his mouth; lava rain lasts about 15 seconds, then the sky clears.
- **GROUND ZERO:** the cracked screen only lasts the round it happened (the orange sky stays for the match).
- **Poses:** INFERNOTH has a pose for every step of all three ultimates. Every other titan's ultimate and the old arms-up specials (ASHVIN's psychic moves, RAGNAVOX's roar, dorsal pulse) now have their own motion.

### Sandbox 13b (Nov 7, 2026): INFERNOTH MELTDOWN kit + all three ultimates
Status: **testing**. Feedback: waiting. Code: `sandbox/src/09-infernoth-meltdown-ults.js` (+ the BRAWLER heavy fix in 08). Sandbox only.
- **Fix:** BRAWLER's heavy (jaw grab) slid forward fast while you held it to charge. Now he only lunges after you let go. Its damage is a little lower (it beats blocks).
- **MELTDOWN:** L L L lava spit (3rd one burns) · M magma wall (blocks shots, burns on touch, one at a time) · H eruption (geyser under the rival; hold = farther) · Special heat beam that leaves burning ground · GRAB shove-off · 1 Meteor Spit · 2 Obsidian Shell (half damage 4s, small shots bounce back) · 3 Volcano Core (lava bombs all around for ~3s).
- **KING** (BRAWLER ultimate): charge, grab, climb the tallest building nearby, pile-drive off the top. "THIS IS MY LAND." / "BOW TO YOUR KING."
- **LAVA DOMAIN** (MELTDOWN ultimate): aimed beam blasts them away, then into the sky: lava rains for the rest of the round (glowing shadows first; half damage to fire titans, none to INFERNOTH), red-orange sky. "KNEEL." / "I AM KING OF ALL."
- **GROUND ZERO** (secret: ultimate ready + in rage): grab, detonate. Levels the area, 75% of the rival's max health, INFERNOTH drops to 1 HP. "YOU CANNOT HIDE." / "FATE WILL DECIDE NOW!" cracking into a roar. Cracked screen + orange-red sky for the rest of the match; round 2 or 3 = fireball rain that hurts him too. A miss uses it up.
- Tip: turn off ∞ HEALTH in ⚙ to see GROUND ZERO leave him at 1 HP.

### Sandbox 13 (Nov 7, 2026): INFERNOTH rework part 1 (armor, rage, BRAWLER kit)
Status: **testing**. Feedback: waiting. Code: `sandbox/src/08-infernoth-brawler.js`. Sandbox only, not in the game. The sandbox now starts as INFERNOTH vs a VALOR dummy (switch in ⚙).
- **Armor:** light hits and small shots never stun him. **Armor bar** (left/right under the HUD): each shrugged-off light hit drains it; 8 hits = ARMOR BROKEN for 3s (he flinches like everyone). Refills after 2s without hits.
- **Rage:** fills as he takes damage (BRAWLER slower, 6s rage; MELTDOWN faster, 4s). Full = nothing staggers him. No stance switching in rage. **Rage glow:** plates light up from the tail tip to his head; white-hot in rage.
- **BRAWLER:** L L L claw, claw, bite · M tail whip (knocks down) · H jaw grab-and-toss (beats block, slow lunge, a miss leaves him open; hold to charge = longer shake, farther throw) · Special seismic stomp · GRAB (F / phone GRAB): building smash if a building is close, otherwise tail throw · 1 Pounce · 2 Burrow (lava spout at the exit for 1s) · 3 Volcano Leap.
- Every stance has its own 1/2/3 now (MELTDOWN keeps its old set until Sandbox 14).
- Balance tweaks: BRAWLER power 1.15 -> 1.1, long recovery on missed grabs. Numbers to tune from feedback.

### Sandbox 12 (Nov 6, 2026): both ultimates redone (Shield Barrage + flash-step Tidecrest Oath)
Status: **testing**. Feedback: waiting. Code: `sandbox/src/15-shield-barrage.js`, `sandbox/src/16-sword-flash.js`. Sandbox only, not in the game.
- **Brawler: SHIELD BARRAGE** (MajorasPride: "forget the ground thing", 4 throws that bounce back, dynamic, cinematic). Aimed throw (a miss = no cutscene), then SPIN TOSS, JUMP SPIN TOSS, a throw off the CHIN (slow-mo, head snaps back), catch, charge behind the giant water shield (kept, his pick), ULTIMATE SHIELD BASH (freeze), and the monster flies off in a straight line like a beam with a water trail and crashes far away. New camera angle every throw. The Sandbox 10 tackle / pin / slam code is still in 11-valor-cine.js but no longer used.
- **Sword: TIDECREST OATH** (MajorasPride: lunging, super fast cuts; a BlazBlue-style super; finish with an Akuma pose and a dragon in the sky). Draw stance, then an aimed LUNGE (a miss = no cutscene). On a hit: the world goes dark like a fighting-game super, 6 flash-step cuts through the monster from every side, each pass leaving fading blue afterimage clones. He lands far side, back to the camera in an Akuma-style stand, while a giant painted water dragon (our own design) draws itself coiling up through the clouds behind the monster. On the sheathe click, every cut opens and one giant cut splits the monster and the sky, and the dragon bursts into water.
- Ultimate lines unchanged. Brawler ultimate renamed SHIELD BARRAGE (was SHIELD PIN).
- **Sword v3, Hibiki's Astral (BlazBlue: Central Fiction) as the reference** (his call, our style on top): the lunge lands, black smoke swallows the monster, VALOR and a **water clone of VALOR** dash through it from opposite sides at once (an X every pass), the last pass is the crossing slash, and the screen cuts to black for a beat. Then the Akuma stand, the dragon and the sky cut.
- **Final city shot** (his reference: a dragon in a figure-8 coil over a night city in a lightning storm): after the sky cut, a wide shot over Neon City, VALOR in front with his back turned (Akuma stand), the water dragon (our own design, not the reference's dragon) coiled in a figure-8 over the skyline with lightning cracking around it.
- **Brawler v2:** VALOR runs at the monster while he throws (closing the gap every throw), catches on the run, lunging throws like Cap's MvC shield throw. Some shots from a flat side-on fighting-game angle. More shots on VALOR (the catch, behind him for the chin throw, a longer hero shot at the end) because he said "show VALOR more".
- **Sword update (Nov 6, late):** shield ultimate approved as is ("perfect"). Sword: buildings hidden for the whole cutscene; the sky dragon, lightning and final city shot are archived in `sandbox/archive/sword-sky-dragon-archive.js` (they didn't show on screen); the stand is now VALOR turning to face the camera with his sword raised, the monster behind him.
- **Buildings in cutscenes (Nov 7):** instead of hiding the whole city, only the buildings standing between the camera and the two titans are hidden, frame by frame, during both ultimate cutscenes (`sandbox/src/18-cine-view.js`).
- **Ultimate camera** (`sandbox/src/17-ult-camera.js`): when an ultimate lands, 1 in 3 times the whole cutscene plays from a flat side-on fighting-game camera; the rest are cinematic. The sword's Akuma stand + final dragon shot always stay cinematic. ⚙ menu: ULT CAMERA: RANDOM / CINEMATIC / FIGHTING GAME.
### Sandbox 11 (Nov 6, 2026): ultimate body poses (no more stiff "T-pose")
Status: **testing**. Feedback: waiting. Code: `sandbox/src/14-ult-poses.js`. Sandbox only, not in the game.
- Why: MajorasPride: "Why is the model just staying there when doing the ultimate?" The ultimate used one fixed pose (arms up) the whole time while the code slid VALOR around.
- **Tidecrest Oath (sword):** plants his feet and raises the sword while the water gathers, thrusts forward to launch the dragon, holds his guard while it coils, winds back and does one huge draw-cut, turns away and sheathes on the click, then stands tall.
- **Shield Pin (brawler):** wind-up and shield throw, reaches out and catches the ricochet, sprints behind the water shield (running legs), low tackle, down on one knee with alternating shield bash / right punch, stands with the shield raised in both hands, then slams it down.
- Misses get their own stumble pose. Other titans keep the old ultimate pose until they get their own.
### Sandbox 10 (Nov 6, 2026): the two ultimates rebuilt to play completely differently
Status: **testing**. Feedback: waiting. Code: end of `sandbox/src/11-valor-cine.js`.
- Why: MajorasPride said both ultimates were "literally the same" (both rushed in and punched).
- **Sword: TIDECREST OATH = long range.** He plants his feet, water gathers into the raised sword, and he launches a giant painted water dragon straight ahead (aimed, steers a little). Dragon hits = cutscene ("LET THEM COME."): the dragon coils and squeezes, VALOR (still far away) does one draw-cut that paints a slash line across the gap, turns his back, sheathes with a *click*, and the dragon bursts. Dragon misses = it crashes far away, no cutscene.
- **Brawler: SHIELD PIN = up close** (inspired by Captain America pinning Iron Man in Civil War, our own moves). He throws the shield (aimed). Shield hits = cutscene ("THIS CITY HAS A SHIELD!"): the rival staggers, VALOR leaps after the shield and catches it mid-air, tackles the rival flat, pins them with 4 shield bashes, raises the shield (top-down freeze) and slams it down. Shield misses = it flies off and comes back, no cutscene.
- **Shield Pin v3 (Civil War style, MajorasPride's notes):** the cutscene opens on the shield smacking the monster (slow-mo close-up), the shield ricochets straight back and VALOR catches it, he charges behind a **giant painted water shield** (spinning rings, foam rim, a wave curl in the middle, no American star) that bursts into a wall of water as he takes the monster's legs out and it DROPS flat, then 4 pinned shield bashes, raise (top-down freeze) and SLAM. Water trails, wakes, ripples and splash columns all the way through.
- No stars anywhere: the Brawler announcement card uses a spinning water whirl, and the KO Star Punch is now just the KO Punch.
- Intro lines on the announcement card stay: "IF I DON'T... WHO WILL!" (Sword) and "FEAR NOT! I'M HERE NOW!" (Brawler).

### Sandbox 9 (Nov 6, 2026): real ultimate cutscenes + new fonts + more kinds of water
Status: **testing**. Feedback: waiting. Code: `sandbox/src/11-valor-cine.js`, `12-fonts.js`, `13-water-more.js`, fonts in `sandbox/fonts/` (license files next to them).
- **Ultimate flow:** PRESS = a short announcement card (his name + the ultimate's name, no quote, no voice). LANDS = a directed cutscene of the ability: HUD hidden, black bars, camera shots, freeze frames, the quote as big text. MISS = no cutscene. Voice is off (text only).
- **Lines:** Sword says "IF I DON'T... WHO WILL!" on the announcement card and "LET THEM COME." when it lands. Brawler says "FEAR NOT! I'M HERE NOW!" on the announcement and "THIS CITY HAS A SHIELD!" when it lands. Rule for every ultimate: an intro line on press + a quote only if it lands. Each stance has its own announcement card (Sword: painted waves on deep blue with a whirlpool; Brawler: comic halftone with a gold starburst). The Sword ultimate now lunges in, so it lands from normal fighting distance.
- **TIDECREST OATH shots:** quote close-up → orbit through the flash cuts → low shot of the water dragon → freeze + white flash on the rising cut → "already cut" shot: VALOR faces the camera and sheathes while the wave crashes behind him.
- **STAR RUSH shots** (renamed from All Day Star Rush): quote close-up → every punch is a new camera angle with a comic word and halftone dots → freeze on the KO uppercut → camera follows them up the geyser. Brawler line: "THIS CITY HAS A SHIELD!" (MajorasPride's pick).
- The cutscene camera never ends up inside a building.
- **Fonts:** Press Start 2P (timer, combo counter, damage counter and numbers, KO meter), Rubik Dirt (big banners like FIGHT! and K.O., ultimate names, cutscene titles, comic words), Permanent Marker (the quote). Packed into the sandbox file by `build_sandbox.py`.
- **More water:** whirlpools, droplet sprays, foam bursts, breaking wave crests and ground ripples, mixed randomly on every hit.

### Sandbox 8 (Nov 6, 2026): two ultimates for VALOR, one per stance
Status: **testing**. Feedback: waiting. Code: `sandbox/src/10-valor-ults.js`.
- **Sword & Shield: TIDECREST OATH.** Line: "IF I DON'T... WHO WILL!" (MajorasPride's pick, a Goku-style hero line). Knight's salute, 6 flash cuts through the rival (each leaves painted water), a water dragon coils around them, one huge rising cut, then he turns his back, sheathes with a *click* and the wave crashes down. Demon Slayer feel, our own moves.
- **Brawler: ALL DAY STAR RUSH.** Line: "I CAN DO THIS ALL DAY!" Star-rush charge; on contact a comic-panel beatdown (POW! BAM!), then a KO uppercut up a giant water geyser. A miss = short recovery.
- **Announce first, cutscene only on a hit** (MajorasPride's rule for every ultimate): pressing it shouts the ultimate's name right away with no freeze; the freeze-frame cutscene with the quote plays only when the attack lands (Sword: rival within dash range; Brawler: the charge connects). A miss = no cutscene, short recovery. VALOR only so far; the other titans get it when their ultimates are redone.
- Ultimates can't be cut short by the Combo Breaker or Break Free. Fire them any time with SUPERS READY.

### Sandbox 7 (Nov 6, 2026): painted water for VALOR (Okami ink + Demon Slayer flow)
Status: **testing**. Feedback: waiting. Code: `sandbox/src/09-water-fx.js`.
- MajorasPride picked "both": flowing water ribbons with black ink outlines, Japanese woodblock wave style. Water stays VALOR's element (no light magic).
- Sword swings leave a painted water ribbon (deep blue, white foam edge, ink outline). Hits throw ink-outlined wave curls and splashes.
- Tide Hook = arc of curling waves. Leg Sweep, Shield Dive, Spin Slash, Overhead Cleave, Sword Plunge = painted wave ring on the ground. Geyser Uppercut and Rising Slash = rising column of curls (the plain white geyser pillar is gone). Shield Throw, Follow Dash and Charging Star leave water trails. KO Star Punch = big wave burst.
- Only VALOR for now. If it's a keeper, every element gets its own painted look.

### Sandbox 6 (Nov 6, 2026): Brawler = boxer (Little Mac style) + Leg Sweep + SUPERS READY
Status: **testing**. Feedback: waiting. Code: `sandbox/src/08-valor-boxer.js`.
- MajorasPride said yes to: a leg sweep, Little Mac style boxing, and both together.
- Faster, snappier jabs. **Leg Sweep** (L L M or M M): low spinning kick that trips the rival.
- **Weave:** tap BLOCK in Brawler = duck/slip, can't be hit for a moment. Keep holding = normal block (shield in hand only).
- **KO meter** (bar under VALOR's health): fills when you land hits (+12) or slip a hit (+20), drops when you get hit (-25). Full = next HEAVY is the **KO Star Punch** (huge hit, smashes a block). Phone HEAVY button says KO! when it's ready.
- **Weak in the air:** Brawler jumps lower and has no air jabs (Shield Dive still works).
- **SUPERS READY** (⚙ test tools, on by default), like MvC2 training mode: the ultimate works at any health, any time, and the KO meter stays full. The ultimate is still the old one (Last Stand: Shield of Dawn) until the cutscene work.

### Sandbox 5 (Nov 6, 2026): TITAN SPEED test
Status: **testing**. Feedback: waiting. Code: `sandbox/src/07-speed.js`.
- ⚙ menu → TITAN SPEED: 100% (now) · 115% · 130%. Speeds up both titans' movement and every attack (wind-up, swing, recovery). Cooldowns, energy and damage stay the same. To help decide if the titans should be faster.
- Decided Nov 6: 1/2/3 stay their own abilities (not combo enders).

### Sandbox 4 (Nov 6, 2026): VALOR's BRAWLER stance + air stun lock fix
Status: **testing**. Feedback: waiting. Code: `sandbox/src/06-valor-brawler.js`.
- Why: MajorasPride felt the rifle kit was "meh" and asked for a full brawler stance instead (sword away, shield kept, Captain America style, Water attacks, no beam). He also pulled off a 27+ hit air combo without trying.
- **The rifle stance is gone from the sandbox.** Its code is kept in `sandbox/archive/valor-rifle-archive.js` (not loaded). The real game still has its old GUN stance until he OKs this.
- **BRAWLER:** sword on the back, fists + shield. Light = Jab Combo (jab, cross, shield bash; a punch if the shield is out; works in the air). Medium = Tide Hook (water hook, pushes back). Heavy = Shield Throw (ricochets back, 2.5s cooldown); **HEAVY again while it flies = Follow Dash** to the rival. Special = Geyser Uppercut (launcher, JUMP to chase, 15 energy, 3s). Jump + Heavy = Shield Dive (water shockwave). Strings: L L L, L L M, L M, M, M M, air L L L.
- **Shield out = no blocking and no auto-guard** (both stances) until it comes back.
- **Stance stats:** SWORD & SHIELD = power +10%, takes 10% less damage. BRAWLER = 10% faster, power -10%, energy refills 15% faster. Swap shows a short "sheathe / draw" pose and a stats toast.
- **Stun lock fix (everyone):** air light attacks (Air Slash, air jabs) now follow the 5th-hit stun rule; max 3 light attacks per jump (land to attack in the air again); **COMBO BREAKER** after 10 hits in a row, the one getting hit breaks free (pushed out, 1s no stun).
- Note: INFERNOTH also has a stance called BRAWLER. Might want a different name for one of them.

### Sandbox 3 (Nov 6, 2026): combat feel (charge, combo strings, wall splat) + new button layout
Status: **testing**. Feedback: waiting. Code: `sandbox/src/04-combat.js`.
- **3 attack buttons:** LIGHT, MEDIUM, HEAVY are separate now (PC: J / K / L, Special moved to U). Medium no longer hides in "tap heavy".
- **Hold to charge** any of the 3: the titan freezes at the wind-up and powers up. Full at 1.2s (up to 2x damage, more knockback, MAX breaks a block). Fires by itself at 2s. Charge bar under your titan.
- **Combo strings (target combos):** the button order picks the swing. VALOR sword: L L L, L L M (Spin Slash), L L H (Cross Cut), L M, L M H, L H (Overhead Cleave, ground bounce), M M (Shield Uppercut, launcher), M H (Lunging Thrust). Air: L L L (Air Slash) then H (Sword Plunge). VALOR rifle and VOIDMAW have their own strings. Full list in the ⚙ menu.
- **Launchers:** after Rising Slash, Shield Uppercut or Overhead Cleave hits, press JUMP to chase the rival into the air.
- **Combo fling:** each hit in a string pushes a little more; finishers fling the rival a tad.
- **Wall splat:** combo a rival into a building and they get pinned + stunned, then bounce back off. Break-away is rock-paper-scissors: STRIKE beats DASH, DASH beats GRAB, GRAB beats BLOCK (wall throw), BLOCK beats STRIKE (brace off the wall). The dummy picks too (BLOCK mode = always block, FIGHT BACK = random).
- **Phone layout:** LIGHT big in the corner, MEDIUM / HEAVY / SPECIAL around it, 1 2 3 in an outer arc, BLOCK / DASH / JUMP / GRAB to the left. 1/2/3 have a cooldown sweep (spin) and flash when ready. PC gets a 1/2/3 bar at the bottom.
- **Fullscreen:** ⛶ FULLSCREEN button next to ⚙ (also in the menu). Browser fullscreen + landscape lock on phones, and the TitanVision TV frame is removed so the fight fills the screen. iPhone Safari can't go truly fullscreen; it still drops the frame.
- **Arena (⚙ menu):** BUILDINGS on/off (on by default now, so walls can be tested), PEOPLE & CARS on/off, WALL SPLAT on/off.
### Sandbox 2 (Nov 6, 2026): VOIDMAW, the dark-magic kaiju
Status: **testing**. Feedback: waiting.
- One giant eye on a body of roots and tentacles, purple rune ring, back tentacles that sway, an eye that follows the rival. Inspired by Shuma-Gorath and Biollante, our own design.
- Light = Tentacle Lash (3-hit combo, long reach). Medium = Vine Sweep (trips). Heavy = Eye Slam when standing, Root Burrow (dives underground and bursts up) when moving. Special = Eye Ring (sticks to the rival, pops after 1.2s; blocking stops it).
- 1 Vine Grab (pulls the rival in from far away). 2 Spore Cloud (turns into spores, can't be hit, reforms away). 3 Dark Rift (spinning purple spell circle that drains health and energy and slows; never stuns).
- One form for now (no stance switch). Ultimate (eye gate, black hands, blood red sky) comes with the cutscene work.
- New panel buttons: YOU (VALOR / VOIDMAW) and DUMMY (INFERNOTH / VOIDMAW / VALOR).

### Sandbox 1 (Nov 6, 2026): fight feel + VALOR's full kit
Status: **testing**. Not in the game yet. Feedback: waiting.
- Every VALOR move has its own pose (wind-up, swing, follow-through) instead of the generic punch.
- The sword hits along its real path, with a slash trail, a "shing" and slash sparks. Shield hits clang.
- **Clash:** if both titans' attacks land at the same moment, sparks fly and both get pushed back.
- **Chains:** light → medium → heavy → special or 1/2/3 cancel into each other when a hit lands.
- **1 / 2 / 3 skills** with their own cooldowns and energy cost. Keys: 1 2 3 (P2: 8 9 0). Phone: three small buttons near your right thumb.
- **VALOR, Sword & Shield:** Light = 3-hit combo (slash, backhand, shield punch). Medium = Shield Bash (drains guard). Heavy = Rising Slash launcher when standing, Lunging Thrust when moving, Sword Plunge in the air. Special = Shield Throw.
- **VALOR, Rifle** (replaced by BRAWLER in Sandbox 4, archived): Light = Rifle Burst. Medium = Rifle-Butt Smash. Heavy = Charged Shot (breaks through the guard). Special = Grenade Lob.
- **VALOR skills:** 1 Charging Star (shoulder charge, can't be stunned, 6s). 2 Rally Wall (blocks the front and counter-slashes, 10s). 3 Dawn Cannon (beam, 14s).
- INFERNOTH (FIGHT BACK mode) uses temporary 1/2/3 skills: Dorsal Pulse, Magma Tail, Heat Beam.
- Not done yet: game controllers can't use 1/2/3 yet; ultimates and their cutscenes are still the old ones.
