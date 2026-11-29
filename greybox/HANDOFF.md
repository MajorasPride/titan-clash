# Titan Clash GREY BOX: read me first

Built Nov 29, 2026 by Fable with MajorasPride. This is the fresh rebuild of Titan Clash as a **grey box**: no skins, no story, just the fight, so the feel can be judged before any art goes in. The old game (`game/`) and the old sandbox (`sandbox/`) are untouched and archived (see "Archive" below).

- Play it: open `greybox/index.html` (double-click works). After the next Push Day it will also be at https://majoraspride.github.io/titan-clash/greybox/
- Private preview (before Push Day): https://claude.ai/artifact/9WXzUpxBw34WBzszkiy4Wf
- Status: **version 0.2 built, waiting for his second play test** (keep / change / cut).

## Play test 1 (his words, Nov 29) and what changed in 0.2
> "Nah, i dont like that at all" ... "Just doesnt feel like how i envisioned. I wanted slow realstic throws and punches like feel giants goibg through the city"

So 0.1 was too quick and arcade-like. Version 0.2 changes the feel, not the feature list:
- **GIANT pace is the new default.** Everything runs at half speed (punch wind-ups about 1 second, a throw is held overhead for almost 2 seconds, bodies fly in long slow arcs, debris falls slowly), sounds are deeper, hit-stop is longer. Hits do 30% more at this pace so slow fights do not drag. The old speed is still there as ARCADE, plus FAST.
- **Giants go through the city.** Every titan now walks straight through any building shorter than 3/4 of its own height. Ploughing through one slows it for a moment. Taller buildings still have to be leaned on, punched or smashed.
- **Buildings collapse, they do not pop.** A wrecked building sinks into its own dust and leans over about 1 to 2 seconds, throwing debris the whole way.
- **Momentum.** Walking builds up and bleeds off speed, and walking speed carries into a punch.
- **Impact frames** (0.2.1, from his Nov 29 ref list): heavy hits, launches and throws flip the screen to negative for 2 to 3 frames, on top of the hit-stop. Light hits do not. One number to tune: `TUNE.impactMin`.
- Camera lower and closer, heavier footsteps, slower tumbling in the air, fighters start closer together, no pickups at GIANT pace.

### 0.3 hitboxes (his words, Nov 29: "These hitboxes suck too, i thought we figrueed these out")
He was right: the grey box had gone back to the old "close enough and facing" cone check, which the sandbox Fight Lab (Sandbox 19) had already replaced. Fixed in 0.3:
- **Limb hits.** A punch, bite or tail lands only if that limb really sweeps through one of the rival's body balls (torso, head, legs, arms, tail). Checked 4 times per frame along the limb's path so fast swings cannot skip through. Buildings are hit the same way.
- **Punches aim.** The arm aims at the rival's body height (down at the beast, up at the kaiju), and the shoulder now drives through the centre line (the old swing twisted the wrong way and pointed the fist off to the side).
- **See them.** Pause menu, or key H: HITBOXES. Blue balls = where a titan can be hit, red = the limb hitting right now.
- `reach` in the move tables is now only what the CPU believes. Not changed yet: grabs, shield bash, charge and pounce still use a distance check (Q7: want those on body balls too?).

Feedback questions for play test 2: Is GIANT pace the slow, realistic feel you pictured, or still not it? If not, what is the closest thing you have seen (a movie scene, a game, a clip)? Is walking through buildings right? Are punches slow enough, or too slow to be fun?

## His brief (his own words, Nov 29)
> "We can even have a faster fight one. But i was thinking kaiju and mechs would feel like big throw through city monster game. I want a game, but keep it basic, just basics like no skins, but we make it feel like pacific rim or godzilla king of monsters"

He also picked all four mechanic sets: the GDD combat set, size matters, city toybox, weapon-fighter feel.

## What is in the grey box
| Thing | How it works |
|---|---|
| 4 grey stand-ins | SHIELD MECH, GUN MECH, KAIJU, BEAST. Plain names on purpose: roster picks G1 to G3 are still open. Player 1 is light grey with cyan lights, player 2 darker grey with orange lights. |
| Thrown through the city | Heavy hits, throws, charges and the beam send the rival flying. They smash through small and mid buildings (extra damage each), splat on tall ones and on the border wall. |
| Size matters | The kaiju is huge and slow, shrugs off light hits, walks through small buildings and is too heavy for a mech to lift (a grab becomes a shove). Mechs are quicker and get thrown much further. Hits from behind do 30% more, so get around the slow ones. |
| City toybox | Grab next to a small building to rip it up, then throw it. Punches and beams wreck buildings. Lean on a building and it gives way. Pickups: green health, blue energy, red rage. Damage to the city stays for the whole match. |
| Weapon-fighter feel | Side-on arena camera that keeps both fighters in view, 8-way movement while facing the rival, shield with parry, ring out into the bay on the south side. |
| GDD combat set | Light chain (3 hits), heavy, special (costs energy), grab, shield bar, dash, no stun-lock (4th hit in a row pops the victim free, and chains push the victim out of reach), auto-guard (missiles hit the shield bar first), Brace + Clash (two heavies meet, mash to win). |
| Heavy feel | Wind-ups, hit-stop, slow motion on big launches, camera shake and zoom punch, footstep thumps, dust, phone vibration. |
| Modes | VS CPU (easy / normal / hard), 2 players on one screen (no split needed, the camera holds both), Training, Watch (CPU vs CPU). Best of 3, 99 second rounds, the storm builds each round. |
| Pace | GIANT (default, half speed, slow and realistic), ARCADE (the 0.1 speed) or FAST (his "faster fight one"). |
| Controls | Keyboard for 2 players, gamepads, and touch (stick on the left, 6 buttons on the right). List is in the menu under "How to play". |

Left out on purpose (grey box): medium attack, the 1 / 2 / 3 abilities, stances, ultimates and cutscenes, weather effects on fighters, civilians, news crew, voices, split screen, real models. All of these are still in the GDD plan.

## Files
- `index.html`: page, HUD, menus, touch buttons.
- `src/1-core.js`: **TUNE and TYPES**, the two tables with every feel number (damage, speed, wind-up, health, launch power). Change the game here first.
- `src/2-world.js`: scene, city, breakable buildings, debris, pickups, rain.
- `src/3-fighter.js`: box bodies, state machine, hits, launches, grabs, shots, clash, poses.
- `src/4-game.js`: CPU brain, camera, HUD, rounds, menus, loop.
- `three.min.js`: three.js r128 (MIT), the same copy the old game uses. No other libraries.
- `tools/test.js`: self-check. `node greybox/tools/test.js` runs every mechanic once plus all 16 CPU matchups at PC and phone size. Last run: ALL PASS.
- `tools/balance.js`: CPU vs CPU win rates. `node greybox/tools/balance.js 4 hard`.

## Balance (first pass, Nov 29, CPU vs CPU on hard, 4 matches per pair)
Overall wins: shield 33%, gun 67%, kaiju 58%, beast 42%. Small sample, so treat it as rough. The shape matches the GDD matchup goal: gun beats kaiju, kaiju breaks the shield mech, shield mech beats the beast, beast beats the gun mech. Average match about 2 and a half minutes. Rounds ended: 93 by K.O., 10 by ring out, 0 by time.

## The 3 learning moments (his Nov 28 rule)
1. **Brief first:** done, it is quoted above.
2. **Checkpoint question for him:** when the kaiju hits a mech with its tail, the mech flies across the map, but when a mech hits the kaiju just as hard, the kaiju barely moves. Which one number in `src/1-core.js` causes that, and why does dividing by it give that result? (Hint: look for `mass`, and for `mv.launch / d.t.mass` in `src/3-fighter.js`.)
3. **Tester:** play it and say keep, change or cut. Feedback questions:
   - Does being thrown through buildings feel like Pacific Rim / King of the Monsters? Too floaty, too short, about right?
   - Does the kaiju feel devastating and the mech feel quick? Is the kaiju fun or just slow?
   - Is the side-on camera right, or too close / too far / too low?
   - Ripping up and throwing buildings: fun or fiddly?
   - Ring out into the bay: keep, change, or cut?
   - Are the phone buttons in reach? Anything you kept pressing by accident?

## Open questions (answer when ready, cheap model is fine)
- Q1 Is GIANT the right default pace after play test 2?
- Q2 Medium attack and the 1 / 2 / 3 abilities: add them to the grey box next, or lock the basics first?
- Q3 Engine: stay in the browser (three.js, works on phone by link) or move to Godot on the new PC? The grey box is small enough to port either way. Not decided; no research run yet.
- Q4 Roster picks G1 to G3 from the GDD are still open; the grey stand-ins do not depend on them.
- Q5 The Nov 13-14 builds (beam clash with choices, night glow, voice cast, hurt limbs, Neon City signs) are saved on a branch now. Which of them should be moved into the grey box later? Examples: beam clash choices first, voices later, night glow when art starts.

## Next floors (plan, nothing started)
1. His play test and the answers above. Tune TUNE / TYPES from his feedback. Skills: ponytail, build-together.
2. Basics he asks for from Q2 (medium, abilities, stances). Skills: ponytail, ponytail-review.
3. Titan Impact as its own move, lock-ups, beam clash choices (port from the Nov 14 branch). Skills: ponytail, repo-scout.
4. Then the GDD phase plan carries on from phase 4 (camera polish) and phase 5 (first real fighter).

## Keep list (what worked in the old game, to carry over later)
- Code-built VALOR body (he called it "perfect, marvelous"), Shield Barrage ultimate ("perfect"), INFERNOTH's KING ultimate, the full ASHVIN twin design.
- Systems: auto-guard shield, energy + cooldowns, ultimate rules (intro line, landed line, 33% side-on camera), disasters that build each round, damage that carries over between rounds, arena cam, city toybox, the train rule.
- Looks: Neon City night look with glowing titans, toon element effects, the Nov 22 building damage (glass, windows going dark, one-motion collapse) and the water test.

## Went-wrong list (rules for the rebuild)
- 27-hit stun-lock combos happened by accident. Rule: every new move gets checked against the no-stun-lock test in `tools/test.js`.
- Titans looked stiff and weapons felt "punchy punchy". Rule: feel first on grey boxes, art after.
- The camera got disjointed late in fights. Rule: one camera, tested in every build.
- Too many things at once (6 titans, weather, voices, city, story). Rule: one floor at a time, finish it, he plays it, then the next.
- Builds sat in Drive as bundles and were never published; build numbers 31 to 34 got used twice. Rule: every build is committed to the `backup` branch the day it is made, and the version text lives in one place.
- The old sandbox version label still says build 30 (not fixed, the old sandbox is frozen).

## Archive (nothing was deleted)
- Branch `archive/v8.5-sandbox35-2026-11-23`: the game and sandbox exactly as they were on main before the rebuild.
- Branch `archive/sandbox34-nov14-unpublished`: the five Nov 13-14 builds that only existed as Drive bundles (T051 beam clash, T061 night glow, T052 WORLDROOT + hurt limbs, T072 voice cast, T056 Neon City look).
- Not done: zip copies in the Drive "Titan Clash" folder. The Drive connector only takes about 3 MB per upload and the zips are 9 to 32 MB.

## Rules that still apply
Sandbox-first and his OK before anything goes to main. Push to `backup` during the week, main only on Push Day (Monday 8 AM). Public repo: never his real name, only MajorasPride. Track every outside asset and license (only three.js so far, MIT).

## Refs he added Nov 29 (from his Opus session prompt)
- Impact frames: https://www.instagram.com/p/Del5BF3s_uj/ (built in 0.2.1 from his one-line description; the page itself could not be opened from the cloud, Instagram blocks it)
- Mech and kaiju shape refs: https://www.instagram.com/reel/DehEkZvMWHB/ , https://www.instagram.com/reel/Df7MHDgsxSb/ (for later, grey box has no skins)
- Melee hit reactions: https://www.instagram.com/reel/Dfe6DRWuIgf/ (not used yet. Q6: run it through his VideoReader so the next chat can read it, then build hit reactions as the next small piece)
- Game math to learn while building: lerp, clamp, distance, dot product. All four are already in the grey box code (momentum walk = lerp, crush and shake = clamp, reach checks = distance, hit-from-behind = facing angle). Good material for the next checkpoint questions.
- Part sets come from Mythic Forge (P018). New PC: Claude Code with Sonnet leading, Haiku for searches, Opus checking before merges.
