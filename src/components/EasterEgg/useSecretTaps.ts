import { useCallback, useRef } from 'react';

// Calls onUnlock after `count` taps that each land within `windowMs` of the
// previous one.
export const useSecretTaps = (
  count: number,
  onUnlock: () => void,
  windowMs = 600,
) => {
  const taps = useRef(0);
  const last = useRef(0);

  return useCallback(() => {
    const now = Date.now();
    taps.current = now - last.current <= windowMs ? taps.current + 1 : 1;
    last.current = now;
    if (taps.current >= count) {
      taps.current = 0;
      onUnlock();
    }
  }, [count, onUnlock, windowMs]);
};
