# Version 1.9.0 — Hold-to-Reveal and Clue Fix

## Fixes
- Fixed the blank role/word side: the parent card performs the 3D flip; the secret face no longer applies a conflicting second 180-degree rotation.
- Changed reveal interaction from tap/auto-hide to press-and-hold. The private role/word remains visible while the player holds the card; releasing the pointer flips it back automatically.
- Removed the 4.5-second auto-hide timer.
- Fixed Impostor “With Clue” display: it now renders `secretWord.clue[language]` instead of the category label.
- Kept the existing next-player handoff after the card returns to its hidden face.

## Test notes
- Source-level checks should verify that the role face uses the actual clue string and that pointer-up closes the card.
- Run a full Next.js production build and test on a real mobile browser before publishing.
