# Version 2.3.0 — Comic Home, How to Play, and Word Difficulty

## Home screen
- New comic-book landing screen inspired by the supplied reference: repeated IMPOSTER typography, red/black palette, comic speech bubbles, floating detective artwork, pulsing eye glow, and a prominent SIMULAN NA action.
- Added a dedicated PAANO LARUIN guide with visual icons and short Tagalog instructions.

## Word selection
- Added RANDOM CATEGORY, which draws from all available word categories.
- Added word difficulty selection: RANDOM, MADALI, and MAHIRAP.
- Current starter difficulty mapping marks seven starter words as hard; remaining current word-bank entries are easy unless explicitly tagged.
- The selected difficulty is preserved for Random Words rounds.

## Online mode
- Added a Coming Soon label only. No online multiplayer service is claimed or activated in this release.
- Recommendation: keep the first release local/pass-and-play. Online multiplayer should be a separate phase using server-authoritative role assignment, private player views, room codes, synchronized timers/votes, and reconnect handling. Do not expose secret roles in public client state.

## Validation
- Source-level checks confirm Home and How to Play stages, difficulty filtering, random-category selection, and difficulty preservation across Random Words rounds.
- ZIP integrity checked. A full Next.js production build and live-device test remain necessary before deployment.
