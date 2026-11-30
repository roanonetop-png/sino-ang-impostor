# Sino ang Impostor?

A Tagalog/English, mobile-first social deduction party game for 4–20 players sharing one device.

## MVP decisions
- Multiple impostors, configurable count
- Impostor information: no clue, category clue, or decoy word
- Final Guess mechanic
- Tagalog / English toggle
- Offline-first direction; no accounts or backend required for the first local prototype

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Project structure

```text
app/          Next.js routes, layout, global styles
components/   Reusable UI components (next step)
data/        Bilingual word packs
lib/          Game rules and role assignment
public/       PWA manifest and static assets
```

## Important prototype limitations
- This is a starter scaffold, not a production-ready release.
- Browser-side randomization is suitable for a casual local prototype, not tamper-proof play.
- The current discussion/final-guess screen is a simplified host-assisted flow. Full secret ballot, tie-breakers, elimination rounds, and precise multi-impostor victory rules are next implementation tasks.
- Expand and review the bilingual word database before publishing.


## Version 1.2 approved requirements

See [`docs/V1.2-SPEC.md`](docs/V1.2-SPEC.md) for the approved single-card role reveal, random first clue giver, per-player and overall clue-round timers, final-five-second ticking, timeout alarm, and skip-not-eliminate behavior. These are development requirements, not a claim that all features are implemented yet.
