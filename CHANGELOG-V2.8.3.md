# Version 2.8.3 — Randomized Secret Card Distribution

## Changes
- Player card reveal order is shuffled independently from the displayed Player List.
- Role assignment uses Fisher–Yates shuffle and preserves the exact selected Impostor count.
- The shuffled reveal order is created once at the start of a game and reused for the full distribution session, preventing skipped or repeated players.
- In Random Words mode, the next round's active-player reveal order is shuffled once from the remaining players. Existing player roles and Impostor identities remain unchanged.
- Voting order also uses the same unbiased shuffle helper.
- The standalone game utility now uses Fisher–Yates instead of the biased random-sort comparator.

## Preserved behavior
- All Crewmates receive the same secret word for a round.
- Impostors receive the configured role notice, category clue, or decoy according to the selected settings.
- The selected number of Impostors is preserved exactly.
- Random Words changes only the secret word between rounds; it does not reassign roles.
