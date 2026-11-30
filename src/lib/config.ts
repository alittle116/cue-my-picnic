// Where the library lives. The sheet must be shared as "anyone with the link can view".
export const SHEET_ID = '1k-4JD0sG-YbSsfSjwB_AMp-2bknymfsU7IVy8a-2izU';

// The "New" tab is where new finds are earmarked. It is not a genre: a song that appears there
// is flagged as new (the LED on its card lights up) and keeps the genres from its other tabs.
export const NEW_TAB = 'New';

// Other tab names are genres. Google's CSV export needs each tab by name and cannot list tabs,
// so they are listed here, in sheet order. Add a name here when a new tab is added.
export const GENRE_TABS = [
  'Jazz Funk',
  'Disco',
  'New World Fusion',
  'Soul',
  'Modern Soul',
  'Classic Rock',
  'Sade',
  'Rock - Rock n Roll and Soul',
  'Indie + Punk',
  'Transitions',
  'Latin',
  'Jazz',
  'Ska + Rocksteady',
  'Dub + Reggae',
  'Indian',
  'Hip Hop',
  'Funk',
  'Brazil',
  'African',
  'Acid Jazz',
  'Club/Pop',
  'Electronic (Old)',
  'Electronic (New)',
  'Electronicic (Downtempo)',
];

export const csvUrl = (tab: string) =>
  `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;

// Scoring knobs. Weights sum to 1.
export const WEIGHTS = { key: 0.4, tempo: 0.4, genre: 0.2 };
export const PITCH_RANGE = 0.08; // turntable pitch fader, plus or minus 8 percent
