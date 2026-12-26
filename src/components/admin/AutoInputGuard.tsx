'use client';

import { useEffect } from 'react';
import { isAutomatedInput } from '@/lib/auto-input';

/** Watches every field on the admin page; calls `onDetected` once when a program, not a person, fills one. */
export default function AutoInputGuard({ onDetected }: { onDetected: () => void }) {
  useEffect(() => {
    let lastKey = -Infinity;
    let done = false;
    const key = (e: Event) => {
      if (e.isTrusted) lastKey = performance.now();
    };
    const input = (e: Event) => {
      const i = e as InputEvent;
      const automated = isAutomatedInput({
        isTrusted: e.isTrusted,
        inputType: i.inputType ?? '',
        composing: Boolean(i.isComposing),
        msSinceKeydown: performance.now() - lastKey,
      });
      if (automated && !done) {
        done = true;
        onDetected();
      }
    };
    const events: [string, (e: Event) => void][] = [['keydown', key], ['input', input], ['change', input]];
    for (const [name, fn] of events) document.addEventListener(name, fn, true);
    return () => {
      for (const [name, fn] of events) document.removeEventListener(name, fn, true);
    };
  }, [onDetected]);
  return null;
}
