# Titan Clash: start here

Mech vs kaiju brawler for phone and PC, built by MajorasPride with Claude, one chat at a time. Public repo: never write his real name, only MajorasPride.

This repo uses a binder (ICM: folders do the routing). Read this file, then `docs/00_now.md`, then only the one tab your job needs. Don't read `docs/_archive/` unless you are looking up something old; search it, don't read it whole.

## Where things live

| Folder | What it is |
|---|---|
| `game/` | The live game (`titan-clash.html`). Changes only with his OK. |
| `sandbox/` | The test build (`titan-clash-sandbox.html`, built from `sandbox/src/`). How it's built: `sandbox/SANDBOX.md`. |
| `myth-forge/` | Mythic Forge, its own project. Handoff: START HERE section of `myth-forge/BUILD-LOG.md`. Not in this binder yet. |
| `docs/00_now.md` | Where we are, what's waiting on him, the next step. |
| `docs/_shared/` | Stays the same every run: rules, feel targets, links, credits. |
| `docs/01_brainstorm/` to `docs/04_promote/` | The loop, one tab per step. |
| `docs/log/sandbox-log.md` | Recent sandbox builds and his feedback. |
| `docs/_archive/` | Old full handoffs and plans. Kept forever (his rule), never edited. |

## Which tab for which job

| Job | Read |
|---|---|
| New idea, design talk, picking what to build | `docs/01_brainstorm/CONTEXT.md` |
| Building or fixing something in the sandbox | `docs/02_sandbox/CONTEXT.md` |
| He played a build and has notes | `docs/03_playtest/CONTEXT.md` |
| Moving approved work into the game, Push Day | `docs/04_promote/CONTEXT.md` |

Every tab also reads `docs/_shared/rules.md`.

## Play links (always give them as clickable links)
- Game: https://majoraspride.github.io/titan-clash/
- Sandbox: https://majoraspride.github.io/titan-clash/sandbox/titan-clash-sandbox.html

## Keeping the binder clean
- One home per fact. Link to it, don't copy it.
- When a job ends: update `docs/00_now.md` and the log. Fix errors in any doc you touch.
- Check links: `python3 -I docs/_tools/links.py docs`
