# 04 Promote: approved sandbox work into the game

## Inputs
- Working: log entries with status `approved` in `docs/log/sandbox-log.md`, and his OK to move them.
- Reference: `docs/_shared/rules.md`, `sandbox/SANDBOX.md` (section "How it's built").

## Process
1. Go through the list of what moves with him and wait for his OK.
2. Move the approved code from `sandbox/src/` into `game/tools/v8-src/`; run `python3 game/tools/build_v8.py`.
3. Archive any game code it replaces (`game/archive/`).
4. Test the game: double-click works, no page errors, phone and PC.
5. Write a patch note in `game/patch-notes/` (next version number) and update `README.md` if the version shown there changed.

## Outputs
- `game/titan-clash.html` rebuilt, new patch note, log entries marked `in game (vX)`.
- `docs/00_now.md` updated.
- Push to `backup` during the week; merge to `main` on Push Day (Mondays 8 AM).

## Check
He OKs the list before step 2, and the game test passes before the push.

## Skills
ponytail-review, ship-it (only for a public release, e.g. itch.io).
