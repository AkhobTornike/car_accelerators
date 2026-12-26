'use client';

import { useEffect } from 'react';
import { watchAutomation } from '@/lib/auto-input';

/** Guards the whole admin page, the sign-in screen included, against programs driving the browser. */
export default function AutoInputGuard({ onDetected }: { onDetected: () => void }) {
  useEffect(() => watchAutomation(document, onDetected), [onDetected]);
  return null;
}
