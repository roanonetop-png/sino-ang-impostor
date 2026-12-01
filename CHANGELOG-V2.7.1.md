# Version 2.7.1 — Party Update Stability Patch

- Fixed Random Words round redistribution after an elimination: only players still in the game receive the refreshed secret-word card, including the player eliminated in the immediately preceding vote.
- Preserved each player's actual player index during card distribution so Impostor Alliance correctly hides the current player's own name and shows only their teammates.
- Kept the existing 30 Truth prompts and 30 Dare prompts per intensity bank, with anti-repeat tracking until each bank is exhausted.
- Retained the repeat-draw flow: every additional Barkada draw requires a fresh 3D card flip before a new consequence is revealed.
- Kept the adult-only alcohol reminder and the no-pressure / non-alcoholic alternative safety language.
- Online multiplayer remains a clearly marked Coming Soon feature; this release is still offline/local pass-and-play.
