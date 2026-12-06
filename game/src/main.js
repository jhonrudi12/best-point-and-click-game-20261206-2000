// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between four screens:
// title, play, paused and game over (the ferry comes home).
//
// ?seed=N fixes the fireflies and shimmer. ?shot=title|harbour|library|attic|ending
// (with &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BEST_KEY, SAVE_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { LINES } from './data.js';
import { createGameState, lanternsLit } from './state.js';
import { onHotspotClick } from './puzzles.js';
import { advance, createDialogue, queueLines, tickDialogue } from './dialogue.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput, hotspotAt, slotAt } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const rng = createRandom(seed);
void rng;
const state = createGameState();
const dlg = createDialogue();
const audio = createAudio();
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function saveGame() {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({
      sceneId: state.sceneId,
      flags: state.flags,
      inventory: state.inventory,
      moves: state.moves,
    }));
  } catch {
    // Saving is a courtesy, never a requirement.
  }
}

function runShot(name) {
  const scene = stageShot(name, state, dlg);
  const best = name === 'title' ? 0 : 3;
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, dlg, best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, state);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  // Test hook (harmless in play): lets a play-tester read the live state.
  window.__nara = { state, dlg, get screen() { return screen; } };

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    Object.assign(state, createGameState());
    screen = SCREEN_PLAY;
    state.screen = SCREEN_PLAY;
    state.startedAt = performance.now();
    queueLines(dlg, LINES.intro);
    audio.unlock();
    audio.startPad();
    announce('Playing. Light the three lanterns before the ferry arrives.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    state.screen = SCREEN_OVER;
    const lit = lanternsLit(state);
    if (lit > best) {
      best = lit;
      saveBest(best);
    }
    audio.win();
    announce(`The ferry comes home. ${lit} lanterns lit.`);
  }

  function handleClick(p) {
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_OVER) {
      // Let the win lines finish first; only then does a click start a new game.
      if (dlg.current) {
        advance(dlg);
        return;
      }
      startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      return;
    }
    // Dialogue first: a click finishes or advances the line.
    if (dlg.current) {
      advance(dlg);
      return;
    }
    const slot = slotAt(state, p);
    if (slot >= 0) {
      const id = state.inventory[slot];
      state.selected = state.selected === id ? null : id;
      audio.click();
      return;
    }
    const hs = hotspotAt(state, p);
    if (!hs) return;
    state.moves += 1;
    const res = onHotspotClick(state, hs);
    queueLines(dlg, res.lines);
    if (res.sound === 'pickup') audio.pickup();
    else if (res.sound === 'wrong') audio.wrong();
    else if (res.sound === 'chime') audio.chime();
    else if (res.sound === 'lantern') audio.lantern();
    else if (res.sound === 'win') audio.win();
    else if (res.sound === 'page') audio.page();
    else audio.click();
    if (state.won) endGame();
    saveGame();
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
      else if (dlg.current) advance(dlg);
    } else if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }
  }

  function step(dt) {
    state.time += dt;
    tickDialogue(dlg, dt);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    const click = input.takeClick();
    if (click) handleClick(click);
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    renderer.draw(state, screen, dlg, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Nara and the Three Lanterns. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
