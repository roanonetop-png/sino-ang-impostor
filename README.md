# SINO ANG IMPOSTOR? — Version 1.2.0

A Filipino/English pass-the-phone social deduction party game prototype built with Next.js.

## Implemented in this build

- Multi-select category checkboxes (Food, Animals, Places, Jobs, Objects, Filipino Culture, Sports)
- Editable player name rows, add/remove player controls (4–20 players)
- Save and load named player groups using browser localStorage
- Adjustable number of impostors
- Impostor information modes: no clue, category clue, decoy word
- Single large playing card shown one player at a time
- Masked detective-style silhouette on the card
- Animated private role reveal and pass-to-next-player flow
- Random first clue giver
- Optional per-player timer (minimum 10 seconds)
- Optional overall clue-round timer
- Final-five-second ticking tone and timeout alarm tone (Web Audio)
- Auto-skip toggle when a per-player timer expires
- Tagalog / English interface toggle
- Simple host-assisted Final Guess flow

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Notes and limitations

- Saved player groups are stored only in the current browser/device.
- Sound effects are generated with Web Audio; browsers may require a user interaction before audio playback.
- The voting flow and multi-impostor elimination are still host-assisted and are not a complete secret electronic ballot system.
- The app is a local prototype, not a tamper-proof multiplayer game.

## Updating the existing GitHub/Vercel deployment

See `UPDATE-GITHUB-VERCEL.txt`. Upload the contents of this extracted folder to the repository root (not the enclosing folder), commit to `main`, and verify that Vercel deploys that exact commit.


## Version 1.3 — Voting Room and multi-round gameplay

- Dedicated Voting Room after every clue round.
- Random first voter and sequential private voting.
- Optional per-voter voting timer with final-five-second ticks and timeout alarm.
- Skip button and timeout-as-skip behavior.
- Vote tally and strict-majority rule; skips count toward the majority threshold.
- No majority means no reveal or elimination; the next numbered round begins.
- Suspenseful “SINO KAYA SIYA?” reveal before showing the accused player's role.
- Final Guess for an accused impostor; multiple-impostor team win logic.
- Clue timers pause during voting.
- Original jester/trickster card-face illustration.
- Round number and remaining-player count.

See `docs/V1.3-VOTING-SPEC.md` for the detailed rules.
