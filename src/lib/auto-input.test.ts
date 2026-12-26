import { describe, expect, it } from 'vitest';
import { isAutomatedInput, isTeleportClick } from './auto-input';

const typed = { isTrusted: true, inputType: 'insertText', composing: false, msSinceKeydown: 5 };

describe('isAutomatedInput', () => {
  it('allows typing, a manual paste, deletion and composition', () => {
    expect(isAutomatedInput(typed)).toBe(false);
    expect(isAutomatedInput({ ...typed, inputType: 'insertFromPaste', msSinceKeydown: 9999 })).toBe(false);
    expect(isAutomatedInput({ ...typed, inputType: 'deleteContentBackward', msSinceKeydown: 9999 })).toBe(false);
    expect(isAutomatedInput({ ...typed, composing: true, msSinceKeydown: 9999 })).toBe(false);
  });
  it('flags script events and text inserted without a key press', () => {
    expect(isAutomatedInput({ ...typed, isTrusted: false })).toBe(true);
    expect(isAutomatedInput({ ...typed, msSinceKeydown: 9999 })).toBe(true);
  });
});

describe('isTeleportClick', () => {
  it('flags only a mouse that jumps to its target', () => {
    expect(isTeleportClick({ pointerType: 'mouse', movesSinceClick: 1, jumpPx: 400 })).toBe(true);
    expect(isTeleportClick({ pointerType: 'mouse', movesSinceClick: 25, jumpPx: 400 })).toBe(false);
    expect(isTeleportClick({ pointerType: 'mouse', movesSinceClick: 0, jumpPx: 0 })).toBe(false);
    expect(isTeleportClick({ pointerType: 'touch', movesSinceClick: 0, jumpPx: 400 })).toBe(false);
  });
});
