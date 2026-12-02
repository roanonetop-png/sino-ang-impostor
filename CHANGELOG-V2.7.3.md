# Version 2.7.3 — Expanded Player Guide & Age-Safe Party Update

- Added a birth-date age gate before entering the Home screen.
- Calculates whether the player is 18+ locally in the browser. The full birth date is cleared from component state after calculation and is not saved or sent to a server; only the adult/minor age band is stored in local browser storage.
- Under-18 sessions do not receive SIP cards or any alcohol-related draw outcomes. Truth, Dare, Ikaw ang Pipili, and other non-alcoholic party tools remain available.
- Expanded the How to Play guide and FAQs in Filipino and English to explain all available modes: Classic / Standard, Elimination, Random Words, multiple-Impostor Awareness and Alliance, clue/decoy choices, game timers, Party Tools, age rules, and Dare timing.
- Expanded each Truth and Dare bank from 30 to 50 prompts per intensity. This provides 50 Light Truth, 50 Light Dare, 50 Wild Truth, and 50 Wild Dare prompts (200 total); the existing anti-repeat logic remains active within each bank.
- Added an optional Dare countdown with 10, 15, 20, 30, 45, 60, or 90 seconds. The countdown starts when a Dare is revealed, ticks during the final five seconds, and plays an alarm at time-up. Timer can be disabled.
- Added Dare timer controls and visible countdowns to both Party Tools and the losing-team card draw.
- Updated the Privacy Policy to explain age-band storage and the self-declared nature of the age check.
- Online multiplayer remains Coming Soon; this release is still local pass-and-play.
