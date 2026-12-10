import { useEffect, useState } from 'react';

const listeners = new Set<() => void>();
let currentNow = Date.now();
let sharedTimer: ReturnType<typeof setInterval> | null = null;
let visibilityBound = false;

function broadcastTick() {
  currentNow = Date.now();
  listeners.forEach((cb) => cb());
}

function handleVisibilityChange() {
  if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
    broadcastTick();
  }
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);

  if (typeof window !== 'undefined') {
    if (!sharedTimer) {
      sharedTimer = setInterval(broadcastTick, 15_000);
    }
    if (!visibilityBound && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
      visibilityBound = true;
    }
  }

  return () => {
    listeners.delete(cb);
    if (listeners.size === 0) {
      if (sharedTimer) {
        clearInterval(sharedTimer);
        sharedTimer = null;
      }
      if (visibilityBound && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        visibilityBound = false;
      }
    }
  };
}

export function useRealtimeNow(): number {
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    setNow(Date.now());
    return subscribe(() => {
      setNow(currentNow);
    });
  }, []);

  return now;
}
