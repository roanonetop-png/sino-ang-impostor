# Version 2.0.0 — Proper Two-Sided Flip Card

## Root cause
Version 1.9 rotated the whole card element (including its text) by 180 degrees. That made the revealed face appear mirrored. The front and back were not independent faces of a 3D card.

## Fix
- Added an inner `.card-flipper` with two independent faces.
- The inner flipper rotates 180 degrees; the back face has its own 180-degree orientation so its text reads normally.
- Both faces use backface visibility to prevent the reverse side showing through.
- The outer gold frame stays stationary.
- Preserved press-and-hold reveal and flip-back on release.
- Added `touch-action: none` on the card to reduce mobile pointer-cancel interruptions.

## Validation
Source-level JSX structure and ZIP integrity checked. Full Next.js build and mobile browser testing are still required.
