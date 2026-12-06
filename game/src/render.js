// Drawing only: the world's state and the current screen in, pixels out. The 1280x480
// playfield is scaled to fit the window and centred. Painted scenes come from scenes.js;
// this file draws the people, the hotspot markers, the HUD, the dialogue bar, the
// inventory strip and the title / pause / ending screens.
import { DIALOGUE, FIELD, FONT, INVENTORY, PALETTE, SCENE } from './config.js';
import { ITEMS, SCENES } from './data.js';
import { createRandom } from './random.js';
import { lanternsLit, sceneOf } from './state.js';
import { paintAttic, paintHarbour, paintLibrary } from './scenes.js';
import { currentLine } from './dialogue.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const PAINTERS = { harbour: paintHarbour, library: paintLibrary, attic: paintAttic };

function makeGrain() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const rng = createRandom(99);
  const img = g.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 120 + Math.floor(rng() * 60);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 14;
  }
  g.putImageData(img, 0, 0);
  return c;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A small procedural icon for an inventory item, drawn in a 56px slot. */
export function drawItemIcon(ctx, id, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'oil') {
    ctx.fillStyle = '#c65a4a';
    ctx.fillRect(-12, -8, 24, 26);
    ctx.fillStyle = '#8a3a2e';
    ctx.fillRect(-12, -8, 24, 5);
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(-4, -14, 8, 8);
    ctx.strokeStyle = '#8a3a2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(20, -12);
    ctx.stroke();
    ctx.fillStyle = '#ffc857';
    ctx.beginPath();
    ctx.arc(21, -13, 2.5, 0, 6.2832);
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, 0, 8, 0, 6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 7);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 7);
    ctx.stroke();
  } else if (id === 'map') {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(-14, -12, 28, 24);
    ctx.strokeStyle = '#8a6f4d';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-14, -12, 28, 24);
    ctx.strokeStyle = '#4a5a8a';
    ctx.beginPath();
    ctx.moveTo(-10, 6);
    ctx.quadraticCurveTo(0, -8, 10, -2);
    ctx.stroke();
    ctx.fillStyle = '#c65a4a';
    ctx.beginPath();
    ctx.arc(8, -4, 2.5, 0, 6.2832);
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a8442e';
    ctx.fillRect(-14, -8, 28, 16);
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(-14, -8, 28, 5);
    ctx.strokeStyle = '#c99a3c';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 8, 2);
      ctx.lineTo(i * 8, 10);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffc857';
    ctx.beginPath();
    ctx.arc(-8, 1, 2, 0, 6.2832);
    ctx.arc(0, 1, 2, 0, 6.2832);
    ctx.arc(8, 1, 2, 0, 6.2832);
    ctx.fill();
  } else if (id === 'lens') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-4, -4, 11, 0, 6.2832);
    ctx.stroke();
    ctx.fillStyle = 'rgba(190, 227, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(-4, -4, 9, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, 4);
    ctx.lineTo(14, 14);
    ctx.stroke();
  }
  ctx.restore();
}

/** Nara, the lantern keeper: teal cloak, hood, a small hand-lantern. Feet at (x, y). */
function drawNara(ctx, x, y, t) {
  const sway = Math.sin(t * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x + sway, y);
  // Cloak.
  ctx.fillStyle = '#2e6b5a';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -52, -10, -66);
  ctx.lineTo(10, -66);
  ctx.quadraticCurveTo(20, -52, 16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#24584a';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-10, -66);
  ctx.lineTo(-2, -66);
  ctx.lineTo(-6, 0);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#24584a';
  ctx.beginPath();
  ctx.arc(0, -72, 13, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(1, -71, 8, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(-1, -76, 8, Math.PI, 0);
  ctx.fill();
  // Hand lantern, glowing.
  const g = ctx.createRadialGradient(20, -44, 2, 20, -44, 22);
  g.addColorStop(0, 'rgba(255, 200, 110, 0.7)');
  g.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(-2, -66, 44, 44);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(12, -52);
  ctx.lineTo(20, -48);
  ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(16, -52, 9, 12);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(17.5, -50, 6, 8);
  ctx.restore();
}

function drawDarman(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#5a4a6b';
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.quadraticCurveTo(-24, -40, -8, -48);
  ctx.lineTo(8, -48);
  ctx.quadraticCurveTo(24, -40, 22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -54, 10, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.arc(0, -46, 8, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#c99a3c';
  ctx.beginPath();
  ctx.ellipse(0, -62, 16, 5, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillRect(-10, -72, 20, 10);
  ctx.restore();
}

function drawSari(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#7a4a6b';
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.quadraticCurveTo(-22, -44, -8, -52);
  ctx.lineTo(8, -52);
  ctx.quadraticCurveTo(22, -44, 20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -58, 10, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(0, -66, 9, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -70, 4, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(-4, -58, 3.5, 0, 6.2832);
  ctx.arc(4, -58, 3.5, 0, 6.2832);
  ctx.moveTo(-1, -58);
  ctx.lineTo(1, -58);
  ctx.stroke();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const grain = makeGrain();
  let lastHover = null;

  function fit() {
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
  }

  function hotspotMarker(ctx, hs, hovered, t) {
    const cx = hs.x + hs.w / 2;
    const cy = hs.y + 6;
    const pulse = 1 + Math.sin(t * 3 + hs.x) * 0.18;
    const r = (hovered ? 13 : 10) * pulse;
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 3.4);
    g.addColorStop(0, 'rgba(255, 200, 87, 0.85)');
    g.addColorStop(1, 'rgba(255, 200, 87, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r * 3.4, cy - r * 3.4, r * 6.8, r * 6.8);
    ctx.strokeStyle = hovered ? 'rgba(255, 220, 140, 0.95)' : 'rgba(255, 200, 87, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.7, 0, 6.2832);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-r * 0.55, -r * 0.55, r * 1.1, r * 1.1);
    ctx.restore();
    ctx.fillStyle = '#fff3c9';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.28, 0, 6.2832);
    ctx.fill();
    // Label chip.
    ctx.font = FONT.label;
    const w = ctx.measureText(hs.label).width + 14;
    const lx = Math.max(4, Math.min(FIELD.width - w - 4, cx - w / 2));
    const ly = hs.y + hs.h + 4;
    ctx.fillStyle = hovered ? 'rgba(20, 14, 8, 0.92)' : 'rgba(20, 14, 8, 0.72)';
    roundRect(ctx, lx, ly, w, 17, 8);
    ctx.fill();
    ctx.strokeStyle = hovered ? PALETTE.gold : 'rgba(255, 200, 87, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = hovered ? '#ffe9a8' : '#f3e5c8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hs.label, lx + w / 2, ly + 9);
  }

  function drawObjectives(ctx, state) {
    ctx.fillStyle = 'rgba(16, 12, 8, 0.66)';
    roundRect(ctx, 10, 8, 316, 46, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 200, 87, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.font = FONT.hud;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(`Lanterns ${lanternsLit(state)}/3  ·  Ferry ${state.flags.ferrySpotted ? 'spotted!' : 'out at sea'}`, 20, 21);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#c9b18a';
    ctx.fillText('Oil ' + (state.flags.hasOil ? '✓' : '○') + '   Key ' + (state.flags.hasKey ? '✓' : '○') + '   Matches ' + (state.flags.hasMatches ? '✓' : '○') + '   Pier ' + (state.flags.pierLit ? '✓' : '○') + '   Lamp ' + (state.flags.lampLit ? '✓' : '○') + '   Attic ' + (state.flags.atticLit ? '✓' : '○'), 20, 41);
  }

  function drawTopBar(ctx, state) {
    ctx.fillStyle = 'rgba(16, 12, 8, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, 0);
    ctx.font = FONT.heading;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(243, 229, 200, 0.9)';
    ctx.fillText(sceneOf(state).title, FIELD.width / 2, 16);
  }

  function drawDialogueBar(ctx, dlg, state) {
    ctx.fillStyle = '#1d130c';
    ctx.fillRect(0, DIALOGUE.top, FIELD.width, DIALOGUE.bottom - DIALOGUE.top);
    ctx.fillStyle = '#2e2114';
    ctx.fillRect(0, DIALOGUE.top, FIELD.width, 3);
    const line = currentLine(dlg);
    if (line) {
      const [speaker, text] = line;
      ctx.font = '700 15px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(speaker, 24, DIALOGUE.top + 26);
      ctx.font = FONT.dialogue;
      ctx.fillStyle = PALETTE.cream;
      wrapText(ctx, text, 24, DIALOGUE.top + 50, FIELD.width - 48, 22);
      if (dlg.queue.length > 0 || dlg.typing) {
        ctx.font = FONT.small;
        ctx.fillStyle = '#c9b18a';
        ctx.textAlign = 'right';
        ctx.fillText('click to continue ▸', FIELD.width - 24, DIALOGUE.bottom - 10);
      }
    } else {
      ctx.font = FONT.dialogue;
      ctx.fillStyle = '#b8a888';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      const hint = state.selected
        ? `Holding the ${ITEMS[state.selected].name} — click something to use it, or click it again to put it away.`
        : 'Click the glowing markers to look, take, talk and use things. Your satchel is below.';
      ctx.fillText(hint, 24, DIALOGUE.top + 44);
    }
  }

  function wrapText(ctx, text, x, y, maxW, lh) {
    const words = text.split(' ');
    let line = '';
    let yy = y;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, yy);
        line = w;
        yy += lh;
      } else line = test;
    }
    ctx.fillText(line, x, yy);
  }

  function drawInventory(ctx, state) {
    ctx.fillStyle = '#241a12';
    ctx.fillRect(0, INVENTORY.top, FIELD.width, INVENTORY.bottom - INVENTORY.top);
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(0, INVENTORY.top, FIELD.width, 3);
    ctx.font = FONT.hud;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText('Satchel', 24, INVENTORY.top + 36);
    state.inventory.forEach((id, i) => {
      const x = 120 + i * 72;
      const y = INVENTORY.top + 8;
      const hovered = state.hoverSlot === i;
      const selected = state.selected === id;
      ctx.fillStyle = selected ? '#4a3517' : hovered ? '#33261a' : '#2e2114';
      roundRect(ctx, x, y, 56, 56, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(255, 200, 87, 0.35)';
      ctx.lineWidth = selected ? 2.5 : 1;
      ctx.stroke();
      drawItemIcon(ctx, id, x + 28, y + 28, 1);
      ctx.font = FONT.label;
      ctx.fillStyle = '#f3e5c8';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].short, x + 28, y + 48);
    });
    if (state.inventory.length === 0) {
      ctx.font = FONT.small;
      ctx.fillStyle = '#8a7a5e';
      ctx.textAlign = 'left';
      ctx.fillText('Empty for now — pick things up as you explore.', 120, INVENTORY.top + 36);
    }
    ctx.font = FONT.small;
    ctx.fillStyle = '#b8a888';
    ctx.textAlign = 'right';
    ctx.fillText('Click an item to hold it · Esc pauses · M mutes', FIELD.width - 24, INVENTORY.top + 36);
  }

  function drawTitle(ctx, state, best) {
    ctx.fillStyle = 'rgba(10, 8, 20, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, SCENE.bottom);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = FONT.title;
    ctx.fillStyle = '#ffe9b8';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 18;
    ctx.fillText('Nara and the Three Lanterns', FIELD.width / 2, 108);
    ctx.shadowBlur = 0;
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillStyle = '#f3e5c8';
    ctx.fillText('A point-and-click tale from the harbour town of Kaliwungu', FIELD.width / 2, 148);
    ctx.font = FONT.body;
    ctx.fillStyle = '#e8d9b0';
    ctx.fillText('Dusk is falling. Light three lanterns before the night ferry reaches the pier.', FIELD.width / 2, 186);
    ctx.font = FONT.body;
    ctx.fillStyle = PALETTE.gold;
    const blink = 0.65 + 0.35 * Math.sin(state.time * 3);
    ctx.globalAlpha = blink;
    ctx.fillText('— Click to begin —', FIELD.width / 2, 232);
    ctx.globalAlpha = 1;
    ctx.font = FONT.small;
    ctx.fillStyle = '#c9b18a';
    ctx.fillText('Mouse to explore · click glowing markers · hold an item, then click where to use it', FIELD.width / 2, 268);
    if (best > 0) {
      ctx.fillText(`Best crossing yet: ${best} lanterns lit`, FIELD.width / 2, 292);
    }
  }

  function drawEnding(ctx, state) {
    ctx.fillStyle = 'rgba(10, 8, 20, 0.58)';
    ctx.fillRect(0, 0, FIELD.width, SCENE.bottom);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = FONT.title;
    ctx.fillStyle = '#ffe9b8';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 18;
    ctx.fillText('The Ferry Comes Home', FIELD.width / 2, 96);
    ctx.shadowBlur = 0;
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillStyle = '#f3e5c8';
    ctx.fillText('Three lanterns burn over Kaliwungu, and the night ferry turns toward the pier.', FIELD.width / 2, 140);
    ctx.font = FONT.body;
    ctx.fillStyle = '#e8d9b0';
    const extra = state.flags.ferrySpotted ? 'You spotted her through the telescope first — you knew she was coming.' : 'Somewhere out on the bay, a horn sounds in answer.';
    ctx.fillText(extra, FIELD.width / 2, 176);
    ctx.font = FONT.body;
    ctx.fillStyle = PALETTE.gold;
    const blink = 0.65 + 0.35 * Math.sin(state.time * 3);
    ctx.globalAlpha = blink;
    ctx.fillText('— Click to play again —', FIELD.width / 2, 226);
    ctx.globalAlpha = 1;
    ctx.font = FONT.small;
    ctx.fillStyle = '#c9b18a';
    ctx.fillText(`Lanterns lit 3/3 · ${state.moves} moves · Thank you for playing`, FIELD.width / 2, 262);
  }

  function drawPaused(ctx) {
    ctx.fillStyle = 'rgba(10, 8, 20, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = FONT.title;
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText('Paused', FIELD.width / 2, FIELD.height / 2 - 20);
    ctx.font = FONT.body;
    ctx.fillStyle = '#f3e5c8';
    ctx.fillText('Click or press Esc to carry on.', FIELD.width / 2, FIELD.height / 2 + 24);
  }

  function vignette(ctx) {
    const g = ctx.createRadialGradient(640, 220, 180, 640, 240, 760);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(8, 6, 18, 0.42)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function draw(state, screen, dlg, best) {
    fit();
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    const scene = sceneOf(state);
    const painter = PAINTERS[scene.id] || paintHarbour;
    painter(ctx, state, state.time);
    // People.
    if (scene.id === 'harbour') {
      drawNara(ctx, scene.nara.x, 300, state.time);
      drawDarman(ctx, 1000, 282, state.time);
    } else if (scene.id === 'library') {
      drawNara(ctx, scene.nara.x, 300, state.time);
      drawSari(ctx, 185, 236, state.time);
    } else {
      drawNara(ctx, scene.nara.x, 300, state.time);
    }
    // Hotspot markers show in play and on the title screen (the cover must read as a
    // point-and-click game at a glance: scene, character, hotspots, dialogue, satchel).
    if (screen === SCREEN_PLAY || screen === SCREEN_TITLE) {
      for (const hs of scene.hotspots) {
        if (hs.kind === 'take' && hs.take && state.inventory.includes(hs.take)) continue;
        if (hs.id === 'spyglass-lens' && state.inventory.includes('lens')) continue;
        hotspotMarker(ctx, hs, state.hover === hs.id, state.time);
      }
    }
    if (screen === SCREEN_PLAY) drawObjectives(ctx, state);
    drawTopBar(ctx, state);
    // Grain + vignette over the scene only.
    ctx.globalAlpha = 0.5;
    const pattern = ctx.createPattern(grain, 'repeat');
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, FIELD.width, SCENE.bottom);
    ctx.globalAlpha = 1;
    vignette(ctx);
    drawDialogueBar(ctx, dlg, state);
    drawInventory(ctx, state);
    if (screen === SCREEN_TITLE) drawTitle(ctx, state, best);
    else if (screen === SCREEN_OVER) drawEnding(ctx, state);
    else if (screen === SCREEN_PAUSED) drawPaused(ctx);
    if (state.hover !== lastHover) lastHover = state.hover;
  }

  return { draw, drawItemIcon };
}
