// Every tuning number and colour in one place. The playfield is a fixed 1280x480 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// Layout: scene 0..330, dialogue bar 330..408, inventory strip 408..480.
export const FIELD = { width: 1280, height: 480 };
export const SCENE = { top: 0, bottom: 330 };
export const DIALOGUE = { top: 330, bottom: 408 };
export const INVENTORY = { top: 408, bottom: 480 };
export const STEP = 1 / 60;
export const BEST_KEY = 'nara-lanterns-best';
export const SAVE_KEY = 'nara-lanterns-save';

export const PALETTE = {
  duskTop: '#1b2340',
  duskMid: '#4a3a63',
  duskLow: '#c96f3f',
  horizon: '#f2a65e',
  moon: '#ffe9b8',
  waterDeep: '#16233d',
  waterLight: '#3d5a80',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  woodLight: '#8a6238',
  gold: '#ffc857',
  goldDim: '#d9a441',
  ink: '#241a12',
  paper: '#f3e5c8',
  paperDark: '#d9c49a',
  teal: '#5ec8b8',
  red: '#c65a4a',
  cream: '#f7ead0',
  shadow: 'rgba(10, 8, 24, 0.55)',
};

export const FONT = {
  title: '700 44px Georgia, "Times New Roman", serif',
  heading: '700 20px Georgia, serif',
  body: '16px Georgia, serif',
  dialogue: 'italic 17px Georgia, serif',
  small: '13px Georgia, serif',
  label: '600 12px Georgia, serif',
  hud: '700 14px Georgia, serif',
};
