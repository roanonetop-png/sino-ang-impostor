# Changelog — Version 1.7.0

- Implemented Impostor Awareness controls (Aware / Unaware), shown only with 2+ Impostors.
- Implemented Impostor Alliance controls (Team Impostor / Lone Wolf), disabled in Unaware mode.
- Team Impostors privately see the names of their fellow Impostors.
- Unaware Impostors receive the normal secret word and no visible Impostor label; internal role remains unchanged.
- Reworked single-card reveal to use a lift/flip-style animation and display role/word on the same card.
- Added Elimination Mode toggle. ON eliminates a unique-majority accused player, including a Crewmate; OFF protects wrongly accused Crewmates.
- Preserved multi-round and existing timer/voting behavior.

**Verification:** JSX parser/build validation pending; GitHub and Vercel have not been updated automatically.
