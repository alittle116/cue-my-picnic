# Cue My Picnic

A live follow-up picker for vinyl DJ sets. Tap the song that is playing and see ranked follow-ups scored on key, tempo and genre. Song data is read from the SSP - Library Google Sheet.

## Status

Data layer and scoring are done and tested. The PWA screens are next.

- `src/lib/config.ts`: sheet id, genre tab list, scoring weights
- `src/lib/library.ts`: reads each tab as CSV, merges songs found in several tabs
- `src/lib/score.ts`: ranking and search
- `test/`: run with `npm test` (Node 22 or later, no install needed)

## Notes

- Each sheet tab is a genre. Add new tab names to `GENRE_TABS` in `config.ts`. The "New" tab is skipped for now.
- BPM and Camelot code are read by content, not by header name.
- Songs with no BPM or Camelot code are hidden from follow-ups.
