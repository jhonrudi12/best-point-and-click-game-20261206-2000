// The screenshot scenes behind ?shot=title|harbour|library|attic|ending. Each one plays
// the real rules forward from a fresh state with a scripted sequence of clicks, so the
// frame is what a short game really looks like and the same seed always gives the same
// frame. Dialogue is finished instantly so the line reads in full.
import { LINES } from './data.js';
import { onHotspotClick } from './puzzles.js';
import { sceneOf } from './state.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { advance, finishAll, queueLines } from './dialogue.js';

function clickHotspot(state, dlg, id) {
  const scene = sceneOf(state);
  const hs = scene.hotspots.find((h) => h.id === id);
  if (!hs) return;
  const res = onHotspotClick(state, hs);
  queueLines(dlg, res.lines);
  finishAll(dlg);
  state.moves += 1;
}

function selectItem(state, id) {
  state.selected = id;
}

/**
 * Set `state`/`dlg` to the named scene and return the screen to draw over it.
 * Names: title (fresh, intro queued), harbour (oil + key collected, pier oiled),
 * library (drawer open, lamp lit, mid-dialogue), attic (lens in telescope, ferry
 * spotted, two lanterns lit), ending (all three lit, won).
 */
export function stageShot(name, state, dlg) {
  state.screen = SCREEN_PLAY;
  state.time = 6;
  if (name === 'title') {
    queueLines(dlg, LINES.intro);
    finishAll(dlg);
    // Stage the title over a harbour that already feels alive: oil and key in hand.
    clickHotspot(state, dlg, 'oil-can');
    clickHotspot(state, dlg, 'fishing-net');
    queueLines(dlg, [LINES.intro[0]]);
    finishAll(dlg);
    return { screen: SCREEN_TITLE };
  }
  if (name === 'library') {
    clickHotspot(state, dlg, 'oil-can');
    clickHotspot(state, dlg, 'fishing-net');
    state.sceneId = 'library';
    clickHotspot(state, dlg, 'ibu-sari');
    selectItem(state, 'key');
    clickHotspot(state, dlg, 'locked-drawer');
    selectItem(state, 'oil');
    clickHotspot(state, dlg, 'reading-lamp');
    selectItem(state, 'matches');
    clickHotspot(state, dlg, 'reading-lamp');
    queueLines(dlg, LINES.sari.slice(2));
    finishAll(dlg);
    state.selected = 'map';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'attic') {
    clickHotspot(state, dlg, 'oil-can');
    clickHotspot(state, dlg, 'fishing-net');
    state.sceneId = 'library';
    selectItem(state, 'key');
    clickHotspot(state, dlg, 'locked-drawer');
    selectItem(state, 'oil');
    clickHotspot(state, dlg, 'reading-lamp');
    selectItem(state, 'matches');
    clickHotspot(state, dlg, 'reading-lamp');
    state.sceneId = 'attic';
    clickHotspot(state, dlg, 'spyglass-lens');
    selectItem(state, 'lens');
    clickHotspot(state, dlg, 'telescope');
    selectItem(state, 'oil');
    clickHotspot(state, dlg, 'attic-lantern');
    queueLines(dlg, LINES.ferrySpotted.slice(0, 1));
    finishAll(dlg);
    state.selected = 'matches';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'ending') {
    clickHotspot(state, dlg, 'oil-can');
    clickHotspot(state, dlg, 'fishing-net');
    selectItem(state, 'oil');
    clickHotspot(state, dlg, 'pier-lantern');
    selectItem(state, 'matches');
    clickHotspot(state, dlg, 'pier-lantern');
    state.sceneId = 'library';
    selectItem(state, 'key');
    clickHotspot(state, dlg, 'locked-drawer');
    selectItem(state, 'oil');
    clickHotspot(state, dlg, 'reading-lamp');
    selectItem(state, 'matches');
    clickHotspot(state, dlg, 'reading-lamp');
    state.sceneId = 'attic';
    selectItem(state, 'oil');
    clickHotspot(state, dlg, 'attic-lantern');
    selectItem(state, 'matches');
    clickHotspot(state, dlg, 'attic-lantern');
    state.won = true;
    return { screen: SCREEN_OVER };
  }
  // Default 'harbour': oil and key collected, pier lantern oiled, dialogue up.
  clickHotspot(state, dlg, 'oil-can');
  clickHotspot(state, dlg, 'fishing-net');
  selectItem(state, 'oil');
  clickHotspot(state, dlg, 'pier-lantern');
  queueLines(dlg, [['Nara', 'The pier lantern drinks the oil. It only needs a flame now.']]);
  finishAll(dlg);
  state.selected = null;
  return { screen: SCREEN_PLAY };
}
