import { describe, expect, it } from 'vitest';
import { isAutomatedInput } from './auto-input';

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
