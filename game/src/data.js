// All of the game's content in one place: items, scenes, hotspots, dialogue and the
// puzzle chain. Hotspots carry a rect (in 1280x480 space), a label, an examine line and
// optional take/use/exit behaviour; puzzles.js decides what a click does with them.

// ---- items ----
export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', short: 'Oil', hint: 'Lamp oil, for the harbour lanterns.' },
  key: { id: 'key', name: 'Brass Key', short: 'Key', hint: 'Small and brass, warm from the net.' },
  map: { id: 'map', name: 'Torn Map', short: 'Map', hint: 'Half a chart of the bay, inked in a hurry.' },
  matches: { id: 'matches', name: 'Matches', short: 'Matches', hint: 'A box of long matches, still dry.' },
  lens: { id: 'lens', name: 'Spyglass Lens', short: 'Lens', hint: 'A ground-glass lens, clear as creek water.' },
};

// ---- dialogue ----
export const LINES = {
  intro: [
    ['Nara', 'Dusk is coming down on Kaliwungu, and the night ferry is already out on the bay.'],
    ['Nara', 'Three lanterns must burn before it reaches the pier — or it will pass us by in the dark.'],
    ['Nara', 'First, lamp oil. There is a can on the crate by the pier.'],
  ],
  darman: [
    ['Pak Darman', 'Evening, Nara. The tide is kind tonight, but the dark is not.'],
    ['Pak Darman', 'Your grandfather lit these lanterns with a steady hand. The pier lantern drinks oil, mind — and a match.'],
    ['Pak Darman', 'Something brass glints in my old net, if your eyes are sharper than mine.'],
  ],
  sari: [
    ['Ibu Sari', 'Nara, child. The library keeps the town\'s memory — and its draughts.'],
    ['Ibu Sari', 'That drawer has been locked since your grandfather\'s day. If you found its key, the drawer is yours to open.'],
    ['Ibu Sari', 'Light the reading lamp when you go. A library should never sit dark while a child of this town still reads.'],
  ],
  ferrySpotted: [
    ['Nara', 'There — through the lens — the ferry\'s own light, rounding the headland!'],
    ['Nara', 'It is coming home. Now the lanterns must be burning when it arrives.'],
  ],
  win: [
    ['Nara', 'Three lanterns burning. The ferry turns toward the pier — it sees us!'],
    ['Nara', 'Kaliwungu is lit, and everyone aboard is coming home.'],
  ],
};

// ---- scenes ----
// hotspot: { id, x, y, w, h, label, examine, take?, use?, exit?, talk?, kind }
// use: { item, need?, gives?, flag?, say } — puzzles.js reads these.
export const SCENES = [
  {
    id: 'harbour',
    name: 'Harbour Pier',
    title: 'Kaliwungu Harbour — dusk',
    nara: { x: 300, y: 252 },
    hotspots: [
      { id: 'pier-lantern', x: 545, y: 58, w: 70, h: 130, label: 'Pier Lantern', kind: 'lantern',
        examine: 'The pier lantern, cold and dark. It needs oil first, then a flame.',
        use: { item: 'oil', flag: 'pierOiled', say: 'Nara tips oil into the pier lantern. Now it only needs a flame.',
          use2: { item: 'matches', flag: 'pierLit', need: 'pierOiled', say: 'The match catches — the pier lantern blooms gold over the water!', needSay: 'The lantern is dry as bone. Oil first, then a flame.' } } },
      { id: 'oil-can', x: 150, y: 216, w: 84, h: 66, label: 'Oil Can', kind: 'take',
        examine: 'A dented oil can, still heavy. The keeper\'s trade.',
        take: 'oil', takeSay: 'Nara takes the oil can. It sloshes, full and ready.' },
      { id: 'fishing-net', x: 700, y: 216, w: 150, h: 66, label: 'Fishing Net', kind: 'take',
        examine: 'Pak Darman\'s old net, salt-stiff and smelling of the sea.',
        take: 'key', takeSay: 'Something brass glints in the net — a small key! Nara pockets it.',
        takeNeed: null },
      { id: 'darman', x: 950, y: 150, w: 110, h: 132, label: 'Pak Darman', kind: 'talk',
        examine: 'Pak Darman mends his nets, humming an old tide-song.',
        talk: 'darman' },
      { id: 'old-boat', x: 1080, y: 210, w: 150, h: 72, label: 'Old Boat', kind: 'look',
        examine: 'The old boat "Srikandi" bobs at her rope, paint peeling, patient as ever.' },
      { id: 'to-library', x: 1210, y: 60, w: 60, h: 220, label: 'Library →', kind: 'exit',
        examine: 'The lane up to the old library, lamplight in its windows.', exit: 'library' },
      { id: 'to-attic', x: 20, y: 60, w: 60, h: 220, label: '↑ Attic', kind: 'exit',
        examine: 'Wooden stairs climb to the clockmaker\'s attic above the chandlery.', exit: 'attic' },
    ],
  },
  {
    id: 'library',
    name: 'Old Library',
    title: 'The Old Library — candlelight',
    nara: { x: 330, y: 252 },
    hotspots: [
      { id: 'reading-lamp', x: 560, y: 90, w: 64, h: 110, label: 'Reading Lamp', kind: 'lantern',
        examine: 'The brass reading lamp, unlit. Oil, then a flame, like all the others.',
        use: { item: 'oil', flag: 'lampOiled', say: 'Nara fills the reading lamp with oil.',
          use2: { item: 'matches', flag: 'lampLit', need: 'lampOiled', say: 'The reading lamp glows warm over the old books.', needSay: 'No oil in the lamp yet. Oil first, then a flame.' } } },
      { id: 'locked-drawer', x: 830, y: 200, w: 110, h: 82, label: 'Locked Drawer', kind: 'take',
        examine: 'A drawer locked tight, its keyhole polished by a hundred curious fingers.',
        use: { item: 'key', flag: 'drawerOpen', say: 'The brass key turns! Inside: a torn map and a box of matches.',
          gives: ['map', 'matches'] } },
      { id: 'ibu-sari', x: 130, y: 140, w: 110, h: 142, label: 'Ibu Sari', kind: 'talk',
        examine: 'Ibu Sari stamps a returned book, spectacles low on her nose.',
        talk: 'sari' },
      { id: 'bookshelves', x: 1000, y: 70, w: 220, h: 212, label: 'Bookshelves', kind: 'look',
        examine: 'Shelves of tide-charts, ship logs and fairy tales — the whole memory of Kaliwungu.' },
      { id: 'window', x: 430, y: 70, w: 110, h: 120, label: 'Window', kind: 'look',
        examine: 'Through the window, the bay darkens. Somewhere out there, the ferry.' },
      { id: 'to-harbour', x: 1210, y: 60, w: 60, h: 220, label: '← Harbour', kind: 'exit',
        examine: 'The door back down to the harbour pier.', exit: 'harbour' },
    ],
  },
  {
    id: 'attic',
    name: 'Clockmaker\'s Attic',
    title: 'The Clockmaker\'s Attic — gears & dust',
    nara: { x: 300, y: 252 },
    hotspots: [
      { id: 'attic-lantern', x: 545, y: 58, w: 70, h: 130, label: 'Attic Lantern', kind: 'lantern',
        examine: 'The attic lantern hangs by the great clock. The last of the three.',
        use: { item: 'oil', flag: 'atticOiled', say: 'Nara oils the attic lantern.',
          use2: { item: 'matches', flag: 'atticLit', need: 'atticOiled', say: 'The attic lantern flares — three lanterns burning!', needSay: 'The lantern needs oil first.' } } },
      { id: 'spyglass-lens', x: 180, y: 210, w: 80, h: 60, label: 'Spyglass Lens', kind: 'take',
        examine: 'A loose lens on the shelf, ground bright and clear.',
        take: 'lens', takeSay: 'Nara takes the spyglass lens. It catches the lamplight like a star.' },
      { id: 'telescope', x: 980, y: 120, w: 130, h: 162, label: 'Telescope', kind: 'look',
        examine: 'The clockmaker\'s telescope points at the bay, its lens missing.',
        use: { item: 'lens', flag: 'ferrySpotted', say: 'Nara sets the lens in the telescope — and there is the ferry, rounding the headland!',
          talk: 'ferrySpotted' } },
      { id: 'workbench', x: 700, y: 210, w: 170, h: 72, label: 'Workbench', kind: 'look',
        examine: 'The workbench: gears, springs and a note — "Gone to market. Mind the cat."',
        use: { item: 'map', flag: 'mapRead', say: 'Nara spreads the torn map on the workbench. The ferry\'s route is marked in red ink — it passes the headland at nightfall.' } },
      { id: 'mochi', x: 1080, y: 216, w: 120, h: 66, label: 'Mochi the Cat', kind: 'talk',
        examine: 'Mochi the cat, asleep on a warm gear. She owns this attic.',
        talk: 'mochi' },
      { id: 'great-clock', x: 1150, y: 40, w: 110, h: 150, label: 'Great Clock', kind: 'look',
        examine: 'The great clock ticks the town\'s time. Seven chimes to nightfall — hurry.' },
      { id: 'to-harbour', x: 20, y: 60, w: 60, h: 220, label: '↓ Harbour', kind: 'exit',
        examine: 'The stairs back down to the harbour pier.', exit: 'harbour' },
    ],
  },
];

export const MOCHI_LINES = [
  ['Mochi', 'Mrrp. (The cat approves of your quest, and of warm gears.)'],
  ['Mochi', 'Purrr. (Translation: the ferry had better hurry. Mochi is hungry.)'],
];

export const OBJECTIVES = [
  { id: 'oil', label: 'Find lamp oil', done: (f) => f.hasOil },
  { id: 'key', label: 'Find the brass key', done: (f) => f.hasKey },
  { id: 'matches', label: 'Find matches', done: (f) => f.hasMatches },
  { id: 'pier', label: 'Light the pier lantern', done: (f) => f.pierLit },
  { id: 'lamp', label: 'Light the reading lamp', done: (f) => f.lampLit },
  { id: 'attic', label: 'Light the attic lantern', done: (f) => f.atticLit },
];
