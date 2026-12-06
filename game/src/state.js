// The game's state: scene, flags, inventory, dialogue, objectives and win. Pure data
// plus small helpers; render.js and puzzles.js act on it.
import { ITEMS, SCENES } from './data.js';

export function createGameState() {
  return {
    screen: 'title', // title | play | paused | over
    sceneId: 'harbour',
    flags: {
      hasOil: false, hasKey: false, hasMatches: false,
      pierOiled: false, pierLit: false,
      lampOiled: false, lampLit: false,
      atticOiled: false, atticLit: false,
      drawerOpen: false, ferrySpotted: false, mapRead: false,
      mochiPurrs: 0,
    },
    inventory: [], // item ids, in pickup order
    selected: null, // selected inventory item id, or null
    hover: null, // hovered hotspot id, or null
    hoverSlot: -1, // hovered inventory slot, or -1
    dialogue: [], // queued [speaker, line]
    dialogueShown: null, // current [speaker, line] or null
    dialogueDone: false,
    time: 0, // seconds since boot, drives fireflies and glows
    moves: 0, // clicks that did something
    startedAt: 0,
    won: false,
    best: 0,
  };
}

export function sceneOf(state) {
  return SCENES.find((s) => s.id === state.sceneId);
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
  if (id === 'oil') state.flags.hasOil = true;
  if (id === 'key') state.flags.hasKey = true;
  if (id === 'matches') state.flags.hasMatches = true;
}

export function lanternsLit(state) {
  const f = state.flags;
  return (f.pierLit ? 1 : 0) + (f.lampLit ? 1 : 0) + (f.atticLit ? 1 : 0);
}

export function isWon(state) {
  return state.flags.pierLit && state.flags.lampLit && state.flags.atticLit;
}

export function itemOf(state, id) {
  return ITEMS[id] || null;
}

export function objectiveStates(state) {
  return [
    { label: 'Find lamp oil', done: state.flags.hasOil },
    { label: 'Find the brass key', done: state.flags.hasKey },
    { label: 'Find matches', done: state.flags.hasMatches },
    { label: 'Light the pier lantern', done: state.flags.pierLit },
    { label: 'Light the reading lamp', done: state.flags.lampLit },
    { label: 'Light the attic lantern', done: state.flags.atticLit },
  ];
}
