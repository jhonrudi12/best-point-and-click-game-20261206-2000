// The puzzle rules: what a click on a hotspot does, given the selected inventory item.
// Returns a list of dialogue lines to say, and mutates the state. Pure logic, no drawing.
import { LINES, MOCHI_LINES } from './data.js';
import { giveItem, hasItem, isWon } from './state.js';

/** Queue lines into the dialogue system (the caller drains them). */
function say(lines, out) {
  for (const line of lines) out.push(line);
}

/**
 * Handle a click on hotspot `hs` in the current scene. `selected` is the id of the
 * inventory item currently selected (or null). Returns { lines, sound } where sound is
 * one of 'click' | 'pickup' | 'wrong' | 'chime' | 'lantern' | 'win' | null.
 */
export function onHotspotClick(state, hs) {
  const out = [];
  const f = state.flags;
  let sound = 'click';

  // Exits move between scenes.
  if (hs.kind === 'exit' && hs.exit) {
    state.sceneId = hs.exit;
    state.selected = null;
    state.hover = null;
    say([['Nara', hs.examine]], out);
    return { lines: out, sound: 'page' };
  }

  // Talking to a character plays their dialogue.
  if (hs.kind === 'talk' && hs.talk) {
    if (hs.talk === 'mochi') {
      const line = MOCHI_LINES[Math.min(f.mochiPurrs, MOCHI_LINES.length - 1)];
      f.mochiPurrs += 1;
      say([line], out);
      return { lines: out, sound: 'click' };
    }
    say(LINES[hs.talk] || [['Nara', hs.examine]], out);
    return { lines: out, sound: 'click' };
  }

  // Taking an item that is lying around.
  if (hs.kind === 'take' && hs.take) {
    if (hasItem(state, hs.take)) {
      say([['Nara', 'Already in my satchel.']], out);
      return { lines: out, sound: 'click' };
    }
    giveItem(state, hs.take);
    say([['Nara', hs.takeSay]], out);
    return { lines: out, sound: 'pickup' };
  }

  // Using an item on a hotspot: the two-step lanterns, the drawer, the telescope, the map.
  if (hs.use) {
    const use = hs.use;
    const selected = state.selected;
    if (selected === use.item) {
      if (f[use.flag]) {
        say([['Nara', 'That is already done.']], out);
        return { lines: out, sound: 'click' };
      }
      f[use.flag] = true;
      if (use.gives) for (const g of use.gives) giveItem(state, g);
      say([['Nara', use.say]], out);
      if (use.talk) say(LINES[use.talk] || [], out);
      state.selected = null;
      if (isWon(state)) {
        state.won = true;
        say(LINES.win, out);
        return { lines: out, sound: 'win' };
      }
      return { lines: out, sound: use.flag.endsWith('Lit') ? 'lantern' : 'chime' };
    }
    if (use.use2 && selected === use.use2.item) {
      if (f[use.use2.flag]) {
        say([['Nara', 'It already burns bright.']], out);
        return { lines: out, sound: 'click' };
      }
      if (use.use2.need && !f[use.use2.need]) {
        say([['Nara', use.use2.needSay]], out);
        return { lines: out, sound: 'wrong' };
      }
      f[use.use2.flag] = true;
      say([['Nara', use.use2.say]], out);
      state.selected = null;
      if (isWon(state)) {
        state.won = true;
        say(LINES.win, out);
        return { lines: out, sound: 'win' };
      }
      return { lines: out, sound: 'lantern' };
    }
    if (selected) {
      say([['Nara', `That does not work here — the ${selected === 'oil' ? 'oil can' : selected} belongs somewhere else.`]], out);
      return { lines: out, sound: 'wrong' };
    }
    // No item selected: describe what the hotspot wants.
    say([['Nara', hs.examine]], out);
    return { lines: out, sound: 'click' };
  }

  // Plain look: just the examine line.
  say([['Nara', hs.examine]], out);
  return { lines: out, sound: 'click' };
}
