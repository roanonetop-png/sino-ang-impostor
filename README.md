# SINO ANG IMPOSTOR?

A bilingual Filipino party-game prototype built with Next.js. Designed for 4–20 players sharing one device.

## Version 1.1 features
- Select multiple word categories using checkboxes.
- Add, edit, and remove player names (4–20 players).
- Save and reload player groups in the same browser using localStorage.
- Tap individual player cards to privately reveal each role and word/clue.
- Impostor information modes: no clue, category clue, or decoy word.
- Adjustable multiple impostors.
- Randomly selects the first player to give a clue.
- Optional clue timer (30 seconds to 5 minutes) or no timer.
- Tagalog / English interface toggle.
- Final Guess prototype.

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Notes
- Saved player groups are stored only in the current browser/device. They are not synced across devices.
- The clue round and voting are currently host-assisted. Formal private voting, tie-breakers, elimination rounds, and full multiple-impostor victory logic are future work.
- This is a prototype, not a tamper-proof multiplayer game. Players sharing one device should avoid looking at another player's private card.
- Word database is a small starter pack and should be expanded and reviewed before release.
