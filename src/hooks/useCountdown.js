import { useCallback, useEffect, useState } from 'react';

// Seconds left until something (e.g. "resend code") is allowed again.
export function useCountdown(initialSeconds = 0) {
  const [left, setLeft] = useState(initialSeconds);

  useEffect(() => {
    if (left <= 0) return undefined;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const restart = useCallback((seconds) => setLeft(seconds), []);
  const mmss = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;

  return { left, mmss, running: left > 0, restart };
}
