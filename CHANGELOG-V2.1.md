# Version 2.1.0 — Impostor Clue Setting Fix

## Root cause
The Game Setup stored the selected impostor information mode in React state, but `startGame()` did not copy that setting into the active `game` object. The role card checks `game.impostorMode`, so the selected Category clue / Decoy mode was unavailable during a round.

## Fix
- Persist `impostorMode` into the active game state when a game starts.
- The existing role-card logic can now correctly show:
  - `category`: the selected word's bilingual clue.
  - `decoy`: the selected word's bilingual decoy word.
  - `none`: no clue message.
- Updated the in-app footer version to 2.1.0.

## Important behavior
- Category clue and Decoy are shown to Aware Impostors.
- In Unaware mode, the assigned Impostor receives the normal secret word without an Impostor label, by design.
- Crew players continue to receive the secret word.

## Validation
- Confirmed all word-bank entries contain bilingual `clue` and `decoy` fields.
- Confirmed `startGame()` now saves the selected `impostorMode` in the game object.
- Full Next.js build and live mobile-browser verification are still required before release.
