// The three painted backdrops. Each painter fills the 1280x330 scene area with layered
// gradients, silhouettes and props in a dusk palette, then the renderer draws the
// characters, hotspots and UI over it. `t` is seconds, for shimmer and fireflies.
import { FIELD, PALETTE, SCENE } from './config.js';
import { createRandom } from './random.js';

const rng = createRandom(20261206);
const STARS = [];
for (let i = 0; i < 90; i += 1) STARS.push({ x: rng() * 1280, y: rng() * 150, r: 0.6 + rng() * 1.4, p: rng() * 6.28 });
const FIREFLIES = [];
for (let i = 0; i < 14; i += 1) FIREFLIES.push({ x: 80 + rng() * 1120, y: 120 + rng() * 160, p: rng() * 6.28, s: 0.4 + rng() * 0.8 });

function sky(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE.bottom);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, SCENE.bottom);
}

function stars(ctx, t, alpha = 1) {
  for (const s of STARS) {
    const a = alpha * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + s.p)));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.2832);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.2);
  g.addColorStop(0, 'rgba(255, 233, 184, 0.55)');
  g.addColorStop(1, 'rgba(255, 233, 184, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 178, 120, 0.5)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, 6.2832);
  ctx.arc(x + r * 0.35, y + r * 0.3, r * 0.13, 0, 6.2832);
  ctx.fill();
}

function fireflies(ctx, t) {
  for (const f of FIREFLIES) {
    const x = f.x + Math.sin(t * f.s + f.p) * 14;
    const y = f.y + Math.cos(t * f.s * 0.8 + f.p) * 8;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.3 + f.p * 2));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, 6.2832);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255, 180, 80, 0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

/** A hanging lantern: post + glass lamp; `lit` makes it glow and show a flame. */
export function drawLantern(ctx, x, y, lit, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -58);
  ctx.quadraticCurveTo(0, -72, 16, -72);
  ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(-3, -6, 6, 10);
  if (lit) glow(ctx, 22, -64, 46 + Math.sin(t * 3) * 4, 'rgba(255, 190, 90, 0.85)', 0.9);
  ctx.fillStyle = '#1f1710';
  ctx.beginPath();
  ctx.moveTo(14, -78);
  ctx.lineTo(30, -78);
  ctx.lineTo(30, -50);
  ctx.lineTo(14, -50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? '#ffd98a' : '#5a5348';
  ctx.beginPath();
  ctx.moveTo(16, -76);
  ctx.lineTo(28, -76);
  ctx.lineTo(28, -52);
  ctx.lineTo(16, -52);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.fillStyle = '#ff9d3c';
    ctx.beginPath();
    ctx.ellipse(22, -62, 3.4, 6 + Math.sin(t * 5) * 1.2, 0, 0, 6.2832);
    ctx.fill();
  }
  ctx.restore();
}

function rooftops(ctx, baseY, color) {
  ctx.fillStyle = color;
  let x = -20;
  const rng2 = createRandom(77);
  while (x < 1300) {
    const w = 90 + rng2() * 90;
    const h = 34 + rng2() * 46;
    ctx.fillRect(x, baseY - h, w, h + 40);
    ctx.beginPath();
    ctx.moveTo(x - 6, baseY - h);
    ctx.lineTo(x + w / 2, baseY - h - 22 - rng2() * 14);
    ctx.lineTo(x + w + 6, baseY - h);
    ctx.closePath();
    ctx.fill();
    // Lit windows.
    for (let i = 0; i < 4; i += 1) {
      if (rng2() < 0.6) {
        ctx.fillStyle = 'rgba(255, 205, 110, 0.85)';
        ctx.fillRect(x + 10 + rng2() * (w - 26), baseY - h + 8 + rng2() * (h - 22), 7, 9);
        ctx.fillStyle = color;
      }
    }
    x += w + 8;
  }
}

export function paintHarbour(ctx, state, t) {
  sky(ctx, PALETTE.duskTop, PALETTE.duskMid, PALETTE.duskLow);
  stars(ctx, t);
  moon(ctx, 1090, 62, 26);
  // Distant town across the bay.
  rooftops(ctx, 168, '#2c2440');
  // The bay: dark water with a moon-road shimmer.
  const wg = ctx.createLinearGradient(0, 168, 0, 300);
  wg.addColorStop(0, '#3d5a80');
  wg.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = wg;
  ctx.fillRect(0, 168, 1280, 132);
  for (let i = 0; i < 26; i += 1) {
    const y = 176 + i * 5;
    const wob = Math.sin(t * 1.1 + i * 1.7) * 22;
    ctx.globalAlpha = 0.10 + 0.08 * Math.sin(t + i);
    ctx.fillStyle = i % 3 === 0 ? '#ffd98a' : '#7fa8c9';
    const w = 60 + ((i * 37) % 120);
    ctx.fillRect(1090 - w / 2 + wob * 0.4, y, w, 2);
  }
  ctx.globalAlpha = 1;
  // The old boat Srikandi, bobbing.
  const bob = Math.sin(t * 0.9) * 2;
  ctx.save();
  ctx.translate(1150, 252 + bob);
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.moveTo(-72, 0);
  ctx.quadraticCurveTo(0, 26, 72, 0);
  ctx.lineTo(58, -16);
  ctx.lineTo(-58, -16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(0, -64);
  ctx.stroke();
  ctx.fillStyle = '#e8d9b0';
  ctx.beginPath();
  ctx.moveTo(0, -62);
  ctx.lineTo(34, -22);
  ctx.lineTo(0, -22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // The pier: planks across the foreground.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 282, 1280, 48);
  ctx.fillStyle = PALETTE.wood;
  for (let x = 0; x < 1280; x += 64) {
    ctx.fillRect(x + 2, 284, 60, 44);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x + 2, 284, 60, 3);
    ctx.fillStyle = PALETTE.wood;
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 282, 1280, 4);
  // Crate with the oil can.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(150, 246, 84, 40);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 2;
  ctx.strokeRect(150, 246, 84, 40);
  ctx.beginPath();
  ctx.moveTo(150, 246);
  ctx.lineTo(234, 286);
  ctx.moveTo(234, 246);
  ctx.lineTo(150, 286);
  ctx.stroke();
  // Fishing net draped over a post.
  ctx.strokeStyle = '#c9b18a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 7; i += 1) {
    ctx.moveTo(706 + i * 20, 216);
    ctx.lineTo(700 + i * 22, 282);
  }
  for (let j = 0; j < 4; j += 1) {
    ctx.moveTo(700, 228 + j * 16);
    ctx.lineTo(850, 222 + j * 16);
  }
  ctx.stroke();
  ctx.fillStyle = '#8a6f4d';
  ctx.fillRect(700, 210, 8, 76);
  // Stairs up to the attic (left) and the lane arch (right).
  ctx.fillStyle = '#3a2c20';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(22 + i * 2, 262 - i * 9, 52 - i * 4, 9);
  ctx.fillStyle = '#241a2e';
  ctx.fillRect(1216, 60, 52, 222);
  ctx.fillStyle = '#f2a65e';
  ctx.fillRect(1222, 66, 40, 90);
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(1242, 156, 20, 0, 6.2832);
  ctx.fill();
  // The pier lantern post.
  drawLantern(ctx, 560, 196, state.flags.pierLit, t);
  fireflies(ctx, t);
}

export function paintLibrary(ctx, state, t) {
  const wg = ctx.createLinearGradient(0, 0, 0, SCENE.bottom);
  wg.addColorStop(0, '#3a2a1c');
  wg.addColorStop(1, '#241a12');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, 1280, SCENE.bottom);
  // Big window with the dusk bay outside.
  ctx.fillStyle = '#141021';
  ctx.fillRect(424, 58, 122, 132);
  const sg = ctx.createLinearGradient(0, 58, 0, 190);
  sg.addColorStop(0, '#2c2a55');
  sg.addColorStop(1, '#c96f3f');
  ctx.fillStyle = sg;
  ctx.fillRect(432, 66, 106, 116);
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath();
  ctx.arc(510, 92, 12, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#141021';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(485, 66);
  ctx.lineTo(485, 182);
  ctx.moveTo(432, 124);
  ctx.lineTo(538, 124);
  ctx.stroke();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 6;
  ctx.strokeRect(424, 58, 122, 132);
  // Bookshelves: rows of coloured spines.
  const shelfRng = createRandom(4242);
  for (let s = 0; s < 3; s += 1) {
    const x0 = 1000 + s * 0 + 0;
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(1000, 62 + s * 0, 0, 0);
  }
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(992, 58, 236, 224);
  const spineColors = ['#a8442e', '#2e6b5a', '#c99a3c', '#4a5a8a', '#7a4a6b', '#3c7a3c'];
  for (let row = 0; row < 4; row += 1) {
    let x = 1000;
    const y = 70 + row * 52;
    while (x < 1216) {
      const w = 10 + shelfRng() * 10;
      ctx.fillStyle = spineColors[Math.floor(shelfRng() * spineColors.length)];
      ctx.fillRect(x, y, w, 40);
      x += w + 2;
    }
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(996, y + 40, 228, 6);
  }
  // Desk with Ibu Sari's stamp and books.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(120, 236, 220, 50);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(120, 236, 220, 8);
  ctx.fillStyle = '#a8442e';
  ctx.fillRect(270, 214, 46, 22);
  ctx.fillStyle = '#2e6b5a';
  ctx.fillRect(276, 206, 40, 10);
  ctx.fillStyle = '#c9b18a';
  ctx.fillRect(150, 222, 30, 14);
  // The locked drawer cabinet.
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(826, 196, 118, 90);
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 3;
  ctx.strokeRect(826, 196, 118, 90);
  ctx.fillStyle = state.flags.drawerOpen ? '#2c1e10' : '#6b4a2f';
  ctx.fillRect(836, 206, 98, 30);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(885, 221, 5, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(836, 244, 98, 32);
  if (state.flags.drawerOpen) {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(844, 210, 40, 22);
    ctx.fillStyle = '#c65a4a';
    ctx.fillRect(890, 212, 34, 18);
  }
  // The brass reading lamp on its stand.
  drawLantern(ctx, 576, 226, state.flags.lampLit, t, 0.9);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(566, 226, 20, 60);
  // Warm pool of lamplight on the floor.
  if (state.flags.lampLit) glow(ctx, 590, 250, 90, 'rgba(255, 200, 110, 0.8)', 0.5);
  // Rug.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 312, 260, 14, 0, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#c99a3c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 312, 230, 10, 0, 0, 6.2832);
  ctx.stroke();
  // Floor.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 286, 1280, 44);
}

export function paintAttic(ctx, state, t) {
  const wg = ctx.createLinearGradient(0, 0, 0, SCENE.bottom);
  wg.addColorStop(0, '#33241a');
  wg.addColorStop(1, '#1d130c');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, 1280, SCENE.bottom);
  // Slanted roof beams.
  ctx.strokeStyle = '#4a2e1c';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(420, 150);
  ctx.moveTo(1280, 0);
  ctx.lineTo(860, 150);
  ctx.stroke();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 90);
  ctx.lineTo(1280, 90);
  ctx.stroke();
  // Round window with the moon and the bay.
  ctx.fillStyle = '#141021';
  ctx.beginPath();
  ctx.arc(640, 96, 62, 0, 6.2832);
  ctx.fill();
  const sg = ctx.createLinearGradient(0, 34, 0, 158);
  sg.addColorStop(0, '#2c2a55');
  sg.addColorStop(1, '#c96f3f');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(640, 96, 54, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath();
  ctx.arc(662, 74, 13, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#4a2e1c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(640, 96, 62, 0, 6.2832);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(640, 34);
  ctx.lineTo(640, 158);
  ctx.moveTo(578, 96);
  ctx.lineTo(702, 96);
  ctx.stroke();
  // The great clock.
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(1150, 40, 110, 150);
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.arc(1205, 96, 40, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * 6.2832;
    ctx.beginPath();
    ctx.moveTo(1205 + Math.sin(a) * 34, 96 - Math.cos(a) * 34);
    ctx.lineTo(1205 + Math.sin(a) * 38, 96 - Math.cos(a) * 38);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(1205, 96);
  ctx.lineTo(1205 + 20, 96 - 14);
  ctx.moveTo(1205, 96);
  ctx.lineTo(1205 - 4, 96 - 26);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(1205, 96, 3, 0, 6.2832);
  ctx.fill();
  // Workbench with gears.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(696, 240, 180, 46);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(696, 240, 180, 8);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  for (const [gx, gy, gr] of [[730, 226, 12], [762, 230, 9], [820, 224, 11]]) {
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, 6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gx, gy, 3, 0, 6.2832);
    ctx.fillStyle = '#d9a441';
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(790, 218, 34, 20);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 1;
  ctx.strokeRect(790, 218, 34, 20);
  // Shelf with the lens (it glints until Nara takes it).
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(170, 236, 100, 10);
  ctx.fillStyle = '#a8442e';
  ctx.fillRect(180, 214, 24, 22);
  ctx.fillStyle = '#2e6b5a';
  ctx.fillRect(210, 218, 18, 18);
  if (!state.inventory.includes('lens')) {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(246, 226, 9, 0, 6.2832);
    ctx.stroke();
    ctx.fillStyle = 'rgba(190, 227, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(246, 226, 7, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(252, 232);
    ctx.lineTo(258, 238);
    ctx.stroke();
  }
  // Telescope on its tripod, pointing at the window.
  ctx.strokeStyle = '#3a2c20';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1040, 282);
  ctx.lineTo(1022, 236);
  ctx.moveTo(1040, 282);
  ctx.lineTo(1058, 236);
  ctx.moveTo(1040, 282);
  ctx.lineTo(1040, 232);
  ctx.stroke();
  ctx.save();
  ctx.translate(1040, 200);
  ctx.rotate(-0.5);
  ctx.fillStyle = state.flags.ferrySpotted ? '#c99a3c' : '#4a3220';
  ctx.fillRect(-70, -12, 140, 24);
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(-78, -16, 14, 32);
  ctx.fillStyle = state.flags.ferrySpotted ? '#bfe3ff' : '#5a5348';
  ctx.beginPath();
  ctx.arc(72, 0, 11, 0, 6.2832);
  ctx.fill();
  ctx.restore();
  if (state.flags.ferrySpotted) glow(ctx, 1112, 190, 40, 'rgba(190, 227, 255, 0.7)', 0.6);
  // Hanging attic lantern.
  drawLantern(ctx, 560, 196, state.flags.atticLit, t);
  // Cat asleep on a warm gear (right side).
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.ellipse(1140, 268, 42, 14, 0, 0, 6.2832);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1176, 258, 12, 0, 6.2832);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1168, 248);
  ctx.lineTo(1172, 238);
  ctx.lineTo(1178, 247);
  ctx.closePath();
  ctx.moveTo(1180, 248);
  ctx.lineTo(1184, 238);
  ctx.lineTo(1188, 248);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1100, 268);
  ctx.quadraticCurveTo(1082, 252, 1096, 240);
  ctx.stroke();
  // Floorboards.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, 286, 1280, 44);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 286);
    ctx.lineTo(x, 330);
    ctx.stroke();
  }
}
