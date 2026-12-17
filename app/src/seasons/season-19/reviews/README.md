# Season 19 footage reviews

These notes record the evidence behind `../timeline-data.ts`: frame-linked checks, judgment calls, approximate coordinates, and uncertainties for each episode. `reconciliation.md` records later corrections across Episodes 4 through the finale and takes precedence over the per-episode notes.

## Data conventions

- Timestamps are whole seconds into the episode's YouTube upload, taken at the first clear frame of a graphic or event rather than when someone mentions it. Recaps are not recorded twice, and post-game promotion is excluded.
- Team locations alternate between stationary and in-transit events. Boarding and arrival frames are the boundaries. A leg that crosses an episode cut continues into the next episode, which records only the arrival.
- Challenge attempts start at the active-challenge graphic and end at the result. A completion is recorded at the Challenge Complete graphic, together with its prefecture unlock. Card-granted unlocks name the card instead of a challenge.
- Hands record only the card kept from each pull, plus every use and discard. A second physical copy held at the same time takes a `-2` suffix.
- New IDs are the kebab-case of the printed title or place name, without macrons. Attempt IDs from Episode 5 on are `<team>-<challenge id>-<episode>-<n>`; earlier attempts keep their shorter IDs when carried forward.
- Approximate coordinates are marked with a comment in `timeline-data.ts`.

## Repeat a review

`../timeline-data.test.ts` replays every stream and checks the on-screen board, hands, and locations observed at each edge of Episodes 5 through the finale. For a visual check, evaluate `review-frames.mjs` in a YouTube tab as described in `episode-3.md`.
