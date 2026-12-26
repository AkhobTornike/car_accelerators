// Tells text a person typed from text a program put into a field. A person's own paste (Ctrl+V, menu), drag and drop,
// autocorrect and IME composition are all allowed.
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
