# Rules (every chat, every step)

From MajorasPride. These beat any skill.

## Working with him
1. Go through every change with him before handing over a new version: short list of what and why, then wait for his OK.
2. He plans big features in their own chats. Finish the job given; suggest new things, don't start them. New ideas go to the add-ons list in the Plan & Results doc.
3. Brainstorm questions always come with example answers.
4. Every build: hold him to the 3 learning moments. (1) He writes the brief first in his own words. (2) After the build he answers one "why does it work" question. (3) He plays it and says keep, change or cut. A build isn't done until his notes are in.
5. Use the cheapest model that fits: Sonnet for routine, Opus for most work, Fable only for major builds. On Fable, do the work and write questions into `docs/00_now.md` instead of asking.
6. No screenshots or preview renders for him unless he asks. (Checking art headless for yourself is fine.)
7. Show which skills you're using on any plan or feature card.

## The game
8. New mechanics go into the sandbox first. Only what he OKs moves into the game. The sandbox build never changes `game/`.
9. Original titans only. Inspired by Godzilla, Pacific Rim, Gundam, Macross is fine; copying isn't. No default "AI look".
10. The game is a folder that must work when `titan-clash.html` is double-clicked: no `fetch()` of local files; `<script src>` is fine. New assets go in `.js` files with base64 inside, like `game/models/`.
11. He plays on PC and phone. HUD never covers buttons.
12. Replaced code gets archived and taken out of the game and sandbox files.
13. Never delete Titan Clash versions, archives or notes. Archive them and tell him before anything is removed.
14. Before building a feature or asset: check what he already has (Drive Used Assets, Quaternius packs, T0xx kits, Command Tracker Tools tab, this repo), then open-source (MIT/Apache/BSD), then build new.
15. Every outside asset gets its credit and license next to it ([credits.md](credits.md)).

## Git
16. Commit and test locally. During the week push only to the `backup` branch. Merge to `main` on Push Day (Mondays 8 AM).
