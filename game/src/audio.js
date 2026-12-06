// Synthesised sound only: short WebAudio bleeps and chimes, no audio files. Everything
// is guarded so the game plays silently when audio is unavailable or muted.
export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let padNodes = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const c = ensure();
    if (!c || !master) return;
    try {
      const t0 = c.currentTime + when;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Sound is garnish; never let it break the game.
    }
  }

  return {
    unlock() { ensure(); },
    isMuted() { return muted; },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.35;
      return muted;
    },
    click() { tone(660, 0.07, 'triangle', 0.25); },
    hover() { tone(880, 0.04, 'sine', 0.08); },
    pickup() { tone(523, 0.1, 'triangle', 0.3); tone(784, 0.14, 'triangle', 0.25, 0.08); },
    wrong() { tone(220, 0.16, 'sawtooth', 0.12, 0, 160); },
    chime() { tone(659, 0.25, 'sine', 0.3); tone(880, 0.3, 'sine', 0.28, 0.1); tone(1318, 0.4, 'sine', 0.2, 0.2); },
    lantern() {
      tone(392, 0.3, 'sine', 0.3);
      tone(523, 0.3, 'sine', 0.28, 0.09);
      tone(659, 0.4, 'sine', 0.28, 0.18);
      tone(784, 0.6, 'sine', 0.25, 0.27);
    },
    win() {
      const notes = [523, 659, 784, 1046, 784, 1046, 1318];
      notes.forEach((n, i) => tone(n, 0.35, 'triangle', 0.28, i * 0.13));
    },
    page() { tone(300, 0.08, 'triangle', 0.15, 0, 520); },
    startPad() {
      const c = ensure();
      if (!c || !master || padNodes) return;
      try {
        padNodes = [];
        [110, 164.8, 220].forEach((f) => {
          const osc = c.createOscillator();
          const g = c.createGain();
          osc.type = 'sine';
          osc.frequency.value = f;
          g.gain.value = 0.03;
          osc.connect(g);
          g.connect(master);
          osc.start();
          padNodes.push(osc);
        });
      } catch {
        padNodes = null;
      }
    },
  };
}
