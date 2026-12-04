# SINO ANG IMPOSTOR?

Filipino / English social deduction party game for 4–20 players.

## Version 1.5.0
- Comic-book / Comic-Con inspired interface.
- Optional Random Words mode: when a round ends without a unique majority vote, a new word is dealt while the same impostor identities remain.
- Single-card private role distribution, impostor clue/decoy modes, clue timers, voting timer, skip, majority voting, and final guess.

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Deploy
Push the project files to the existing GitHub repository and let Vercel deploy the `main` branch.


## Version 1.6 specifications
- Impostor Awareness: Aware / Unaware.
- Impostor Alliance: Team Impostor / Lone Wolf.
- See `docs/V1.6-SPEC.md` for behavior, privacy rules, compatibility, and acceptance tests.

**Note:** These are approved development specifications; the new gameplay options are not yet implemented in this source package.


## Version 1.7.0
- Impostor Awareness and Alliance settings are implemented in Game Setup and appear only when 2+ Impostors are selected.
- Team Impostors can privately see their allies; Lone Wolves cannot.
- Unaware Impostors receive the normal word without being told their hidden role.
- Single-card lift/flip reveal animation.
- Optional Elimination Mode for progressively removing players after majority votes.
- See `docs/V1.6-SPEC.md` and `CHANGELOG-V1.7.md`.


## Version 1.8.0 — Branding and Flip Cards
- Home screen uses the masked detective artwork with a single **SIMULAN NA →** button.
- The same artwork is configured as the app icon / PWA icon.
- Secret role and word cards use a 3D flip reveal and automatically flip back after 4.5 seconds.
- After the card flips back, the host can pass the device to the next player.
- See `CHANGELOG-V1.8.md`.


## Version 1.9.0 fixes
- Role and word card now uses press-and-hold to reveal; release to flip back.
- Fixed hidden back-face rendering caused by conflicting 3D transforms.
- Fixed Impostor clue display to show the actual clue text rather than the category.
See `CHANGELOG-V1.9.md`.


## Version 2.0.0
Corrected the mirrored reveal by rotating an inner two-sided card flipper instead of rotating the whole card and its text. Preserves hold-to-reveal and flip-back-on-release.
See `CHANGELOG-V2.0.md`.


## Version 2.1.0 — Clue setting fix
The selected Impostor information mode is now saved into the active game state. Category clue and Decoy can therefore render on the private Impostor card as selected in Game Setup. See `CHANGELOG-V2.1.md`.


## Version 2.2.0 — Voting and Elimination rules
- Non-Elimination Mode: a wrong majority accusation of a Crewmate ends the game immediately; Impostors win.
- Elimination Mode: the accused player is removed from future clue turns and voting; no further clue turn or per-player timer is assigned to eliminated players.
See `CHANGELOG-V2.2.md`.


## Version 2.3.0
- Comic-book home screen with animated eye glow, repeated IMPOSTER backdrop, and speech bubbles.
- Added Tagalog How to Play guide with icons.
- Added Random Category and Random / Easy / Hard word difficulty selection, with hard-word entries represented across all starter categories.
- Online multiplayer is marked Coming Soon and is not active in this local pass-and-play release.
See `CHANGELOG-V2.3.md`.


## Version 2.3.1 — Build Fix
Fixed missing closing braces in `data/words.js` that caused Vercel's `Unexpected eof` compilation error. See `CHANGELOG-V2.3.1.md`.


## Version 2.4.0 — JANG FAMILY & Barkada Party Tools
Adds JANG FAMILY attribution, draft Privacy Policy and Terms of Use, future Rate App/Restore Purchases placeholders, and optional Party Mode with Dice Roll and Truth or Dare. See `CHANGELOG-V2.4.md`.


## Version 2.4.1 update

Barkada Special now opens Party Tools directly after a completed game when enabled. The safe dice outcome is labelled “LIGTAS KA!”, Light / Chill and Barkada / Mas Makulit use different Truth and Dare prompts, and comic burst labels are sized to remain legible on mobile. Alcohol-related prompts are voluntary and for legal-age adults only.


## Version 2.5.0 — Expanded Categories (historical)

The word bank then included 14 selectable categories with individual icons: Food, Animals, Places, Profession, Objects, Filipino Culture, Sports, American Superheroes, Filipino Superheroes, Filipino Vloggers, School, Anime, Cartoons, and Emotions. Players can select multiple categories or enable Random Category. The new word packs include Filipino and English words, clues, and decoys.

## Version 2.6.0 — Barkada Card Draw (historical)

See `CHANGELOG-V2.6.md` for the Barkada Card Draw update. The post-game draw is assigned to the losing team, with a randomized draw order. Party cards include Truth, Dare, Ikaw ang Pipili (Truth or Dare only), Sip 1, Sip 2, and Pass – Ma Muna.


## Version 2.7.1

See `CHANGELOG-V2.7.md` for the Comic Party Update, additional categories, prompt anti-repeat fix, repeatable 3D card draws, and TARA LARO PA rematch screen. Online multiplayer remains planned.


## Historical release notes — Version 2.7.1
- 19 selectable categories, each with an icon and bilingual words, clues, and decoys.
- Additional categories: Filipino Celebrities, K-Pop Idols, Brands & Logos, Movies & TV Shows, and Mythical Creatures.
- Truth and Dare prompt banks contained 30 prompts for each type in each intensity (120 prompts total in that release). A prompt is not repeated until its bank is exhausted.
- After revealing a Barkada card, the same player can choose BUNOT ULIT to reset the card and perform another 3D flip, or pass to the next randomly ordered losing-team player.
- After the final losing-team draw, the TARA LARO PA! rematch screen appears.
- Alcohol reminder: adults only; children must not participate in alcohol-related prompts. No specific drink is prescribed and no one is forced to drink.
- The supplied CHAOS / BARKADA comic artwork is used in Party Tools, and the masked detective has a non-speech HAHAHA! comic text effect on Home.
- Online multiplayer remains a future milestone and is not implemented in this release.


## Version 2.7.1 stability patch

After an elimination, Random Words now redistributes the refreshed secret word only to players who remain active. Impostor Alliance card display also uses the correct active player's identity. Online multiplayer remains Coming Soon.


## Version 2.7.2 — Expanded How to Play Guide

The in-app player guide now explains all current gameplay modes and setup options in Filipino and English, and includes FAQs about spotting the Impostor, role assignment, player count, local play, and Online Mode. See `CHANGELOG-V2.7.2.md`.


## Version 2.7.3 — Expanded Player Guide & Age-Safe Party Update

- First-entry birth-date age gate. The full date is not stored or transmitted; only the adult/minor age band is kept locally in the browser.
- Under-18 players do not see SIP or alcohol-related cards. Kid-safe Truth, Dare, and other non-alcoholic party tools remain available.
- The Filipino / English How to Play guide and FAQ now cover all game modes, Impostor settings, clue options, timers, Party Tools, age rules, and Dare countdown.
- 50 prompts per Truth/Dare bank per intensity: 200 prompts total across Light and Barkada / Wild.
- Optional Dare timer: 10–90 seconds, with final-five-second ticks and a time-up alarm. Timer controls are available in Party Tools and losing-team draw.
- Online multiplayer remains Coming Soon; local pass-and-play only.


## Version 2.8.0 — Compact Setup Navigation

Game Setup now uses a compact, one-screen overview with short summary rows. Select a row to open a dedicated panel, then use BACK or DONE to return. Existing settings remain available in Players, Impostors & Clues, Categories & Words, Game Modes, and Time Settings. Online multiplayer remains Coming Soon.


## Version 2.8.2 — Original App Icon

- Replaced the app icon and PWA 512px icon with a newly created, original split-mask / spade comic emblem.
- The new mark is a distinct design and does not reproduce the supplied hooded-hacker reference image.
- The in-game hooded character artwork remains separate from the app icon.


## Version 2.8.3 — Randomized Secret Card Distribution

Player reveal order is independently randomized from the player list using Fisher–Yates shuffle. Roles are assigned from a separate shuffle while preserving the selected Impostor count. The reveal sequence is fixed for the current distribution session so no player is repeated or skipped. Random Words creates a fresh shuffled reveal sequence from remaining players while preserving roles and Impostor identities. Crew share one secret word per round; Impostors receive the configured clue/decoy behavior.
