// Mouse and keyboard input: hover tracking over hotspots and inventory slots, clicks,
// and the keys (Space/Enter confirm, Esc pause, M mute). Coordinates are converted from
// the window into the 1280x480 playfield, the same scale the renderer uses.
import { FIELD, INVENTORY } from './config.js';
import { sceneOf } from './state.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas, state) {
  let actions = 0;
  let click = null; // { x, y } in playfield coords, consumed by takeClick
  let hoverDirty = false;

  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = (rect.width - FIELD.width * scale) / 2;
    const oy = (rect.height - FIELD.height * scale) / 2;
    return { x: (clientX - rect.left - ox) / scale, y: (clientY - rect.top - oy) / scale };
  }

  function updateHover(p) {
    const scene = sceneOf(state);
    let found = null;
    for (const hs of scene.hotspots) {
      if (p.x >= hs.x && p.x <= hs.x + hs.w && p.y >= hs.y && p.y <= hs.y + hs.h) {
        if (hs.kind === 'take' && hs.take && state.inventory.includes(hs.take)) continue;
        if (hs.id === 'spyglass-lens' && state.inventory.includes('lens')) continue;
        found = hs.id;
        break;
      }
    }
    state.hover = found;
    let slot = -1;
    if (p.y >= INVENTORY.top + 8 && p.y <= INVENTORY.top + 64) {
      const i = Math.floor((p.x - 120) / 72);
      if (i >= 0 && i < state.inventory.length) slot = i;
    }
    state.hoverSlot = slot;
    hoverDirty = true;
  }

  canvas.addEventListener('mousemove', (e) => updateHover(toField(e.clientX, e.clientY)));
  canvas.addEventListener('click', (e) => {
    const p = toField(e.clientX, e.clientY);
    click = p;
    updateHover(p);
  });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      e.preventDefault();
    } else if (e.code === 'Escape') actions |= ACTION_PAUSE;
    else if (e.code === 'KeyM') actions |= ACTION_MUTE;
  });

  return {
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
    takeClick() {
      const c = click;
      click = null;
      return c;
    },
    hoverChanged() {
      const d = hoverDirty;
      hoverDirty = false;
      return d;
    },
  };
}

/** Which hotspot (if any) sits under playfield point `p` in the current scene. */
export function hotspotAt(state, p) {
  const scene = sceneOf(state);
  for (const hs of scene.hotspots) {
    if (p.x >= hs.x && p.x <= hs.x + hs.w && p.y >= hs.y && p.y <= hs.y + hs.h) {
      if (hs.kind === 'take' && hs.take && state.inventory.includes(hs.take)) continue;
      if (hs.id === 'spyglass-lens' && state.inventory.includes('lens')) continue;
      return hs;
    }
  }
  return null;
}

/** Which inventory slot (if any) sits under playfield point `p`. */
export function slotAt(state, p) {
  if (p.y < INVENTORY.top + 8 || p.y > INVENTORY.top + 64) return -1;
  const i = Math.floor((p.x - 120) / 72);
  return i >= 0 && i < state.inventory.length ? i : -1;
}
