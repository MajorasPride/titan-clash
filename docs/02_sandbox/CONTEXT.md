# 02 Sandbox: build the picked plan in the sandbox

## Inputs
- Working: the picked plan in `docs/00_now.md` (Next step).
- Reference: `docs/_shared/rules.md`, `sandbox/SANDBOX.md` (how the sandbox is built, settings menu), the top entry of `docs/log/sandbox-log.md`.
- Code: `sandbox/src/` (sandbox-only test code), `game/tools/v8-src/` (the game's source, read-only from here).

## Process
1. One chunk at a time. New code goes in a new numbered file in `sandbox/src/` (next number after the highest one there).
2. Rebuild: `python3 sandbox/build_sandbox.py`.
3. Bot check in headless Chrome (pattern: `sandbox/tools/core2-test/`): page loads, no errors, the new thing does what the chunk's "done when" says.
4. Never edit `game/`. Replaced sandbox code gets archived to `sandbox/archive/`.
5. Two failed tries at the same thing: stop, write what failed in the log entry, change approach.

## Outputs
- `sandbox/titan-clash-sandbox.html` rebuilt.
- A new entry at the top of `docs/log/sandbox-log.md`: status `testing`, code files, what it does, bot check, not checked, feedback questions, one "why does it work" question.
- Commit locally; push to `backup` only.

## Check
Bot check passes, and the log entry exists. Then hand him the sandbox link and go through the change list with him.

## Skills
ponytail (code), modern-web-guidance (web page code), engineering:debug when something broke.
