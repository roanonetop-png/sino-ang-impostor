# Version 2.2.0 — Voting and Elimination Rules

## Corrected non-Elimination Mode
- If a player receives a valid unique majority (2+ votes) and is a Crewmate while Elimination Mode is OFF, the game ends immediately.
- The Impostors win. There is no second round after a wrong Crewmate accusation in this mode.

## Elimination Mode
- If Elimination Mode is ON, a player selected by a valid unique majority is eliminated even if they are a Crewmate.
- Eliminated players are excluded from subsequent clue-turn order and voting order.
- Since only active players are placed in the next clue-turn order, eliminated players receive no further clue turn and no per-player clue timer.
- Round clue-turn counter now displays active turn count rather than total original player count.

## Impostor accusation
- If an accused Impostor correctly guesses the secret word in Final Guess, the Impostors win immediately.
- If an accused Impostor gives an incorrect guess or skips Final Guess, that Impostor is eliminated and the game checks remaining win conditions.

## Validation
- Source-level checks confirm the non-Elimination wrong-Crewmate path goes directly to Game Over with Impostors winning.
- Source-level checks confirm eliminated players are excluded from future clue and vote order.
- Full Next.js production build and live mobile-browser playtesting remain required.
