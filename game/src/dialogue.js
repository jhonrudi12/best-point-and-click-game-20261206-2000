// The dialogue bar: a queue of [speaker, line] pairs, shown one at a time with a
// typewriter effect. Clicking (or Space) finishes the current line, then advances.
export function createDialogue() {
  return {
    queue: [],
    current: null, // { speaker, line, shown }
    typing: false,
  };
}

export function queueLines(dlg, lines) {
  for (const [speaker, line] of lines) dlg.queue.push({ speaker, line, shown: 0 });
  if (!dlg.current && dlg.queue.length > 0) advance(dlg);
}

export function advance(dlg) {
  if (dlg.current && dlg.current.shown < dlg.current.line.length) {
    dlg.current.shown = dlg.current.line.length;
    dlg.typing = false;
    return true;
  }
  dlg.current = dlg.queue.shift() || null;
  dlg.typing = !!dlg.current;
  return !!dlg.current;
}

export function tickDialogue(dlg, dt) {
  if (dlg.current && dlg.typing) {
    dlg.current.shown = Math.min(dlg.current.line.length, dlg.current.shown + dt * 55);
    if (dlg.current.shown >= dlg.current.line.length) dlg.typing = false;
  }
}

export function dialogueActive(dlg) {
  return dlg.current !== null || dlg.queue.length > 0;
}

/** Instantly finish all queued dialogue (used by the screenshot stager). */
export function finishAll(dlg) {
  while (dlg.queue.length > 0) advance(dlg);
  if (dlg.current) dlg.current.shown = dlg.current.line.length;
  dlg.typing = false;
}

/** The line currently visible, fully typed, or null. */
export function currentLine(dlg) {
  if (!dlg.current) return null;
  return [dlg.current.speaker, dlg.current.line.slice(0, Math.floor(dlg.current.shown))];
}
