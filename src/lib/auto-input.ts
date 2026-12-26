// Tells text a person typed from text a program put into a field. A person's own paste (Ctrl+V, menu), drag and drop,
// autocorrect and IME composition are all allowed. Also spots browser automation (Claude in Chrome, Playwright).
export const KEY_WINDOW_MS = 1000;

export interface InputSignal {
  isTrusted: boolean;
  inputType: string;
  composing: boolean;
  msSinceKeydown: number;
}

export function isAutomatedInput(s: InputSignal): boolean {
  if (!s.isTrusted) return true; // dispatched by a script
  // Real typing always has a keydown just before; text injected through the debugger protocol has none.
  return s.inputType === 'insertText' && !s.composing && s.msSinceKeydown > KEY_WINDOW_MS;
}

/** Elements Claude in Chrome adds to a page it is working on (glow border, stop button, phantom cursor...). */
export const AGENT_SELECTOR = '[id^="claude-"]';
const JUMP_PX = 60;
const MIN_MOVES = 3;

export interface PointerSignal {
  pointerType: string;
  movesSinceClick: number;
  jumpPx: number;
}

/** A hand drags the mouse to its target through many positions; a driver jumps there in one step or two. */
export function isTeleportClick(s: PointerSignal): boolean {
  return s.pointerType === 'mouse' && s.movesSinceClick < MIN_MOVES && s.jumpPx > JUMP_PX;
}

/** Watches a page for text, clicks or tools that are not a person's. Calls `onDetected` once; returns the clean-up. */
export function watchAutomation(doc: Document, onDetected: () => void): () => void {
  let done = false;
  const fire = () => {
    if (done) return;
    done = true;
    onDetected();
  };
  const win = doc.defaultView!;
  let lastKey = -Infinity;
  let moves = 0;
  let strikes = 0;
  let last: { x: number; y: number } | null = null;
  let jump = 0;

  const onKey = (e: Event) => {
    if (e.isTrusted) lastKey = performance.now();
  };
  const onInput = (e: Event) => {
    const i = e as InputEvent;
    const automated = isAutomatedInput({
      isTrusted: e.isTrusted,
      inputType: i.inputType ?? '',
      composing: Boolean(i.isComposing),
      msSinceKeydown: performance.now() - lastKey,
    });
    if (automated) fire();
  };
  const onMove = (e: PointerEvent) => {
    if (last) jump = Math.max(jump, Math.hypot(e.clientX - last.x, e.clientY - last.y));
    last = { x: e.clientX, y: e.clientY };
    moves += 1;
  };
  const onDown = (e: PointerEvent) => {
    // The first click after the page opens has no earlier position to compare with, so it cannot be judged.
    const teleport = isTeleportClick({ pointerType: e.pointerType, movesSinceClick: moves, jumpPx: jump });
    moves = 0;
    jump = 0;
    // Two in a row: a single odd one (window switch, remote desktop) is forgiven.
    strikes = teleport ? strikes + 1 : 0;
    if (strikes >= 2) fire();
  };
  const onClick = (e: Event) => {
    // A script's own .click(). The one the panel makes itself (saving an export) is a download link.
    const el = e.target as Element;
    if (!e.isTrusted && !(el.tagName === 'A' && el.hasAttribute('download'))) fire();
  };

  const events = [
    ['keydown', onKey], ['input', onInput], ['change', onInput], ['pointermove', onMove], ['pointerdown', onDown], ['click', onClick],
  ] as [string, EventListener][];
  for (const [name, fn] of events) doc.addEventListener(name, fn, true);

  const observer = new win.MutationObserver(() => {
    if (doc.querySelector(AGENT_SELECTOR)) fire();
  });
  observer.observe(doc.documentElement, { childList: true, subtree: true });

  // Playwright, Puppeteer and Selenium announce themselves; headless browsers name themselves in the user agent.
  if (win.navigator.webdriver || /HeadlessChrome/.test(win.navigator.userAgent) || doc.querySelector(AGENT_SELECTOR)) fire();

  return () => {
    observer.disconnect();
    for (const [name, fn] of events) doc.removeEventListener(name, fn, true);
  };
}
