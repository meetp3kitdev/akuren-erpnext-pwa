import { useEffect, useRef } from 'react';

export const LIVE_SYNC_EVENT = 'akuren:live-sync';

export function triggerLiveSync() {
  window.dispatchEvent(new CustomEvent(LIVE_SYNC_EVENT));
}

/**
 * Re-run data fetches whenever the user returns to the PWA tab/window or triggers sync,
 * keeping Local ERPNext and Local PWA synchronized two-way.
 */
export function useLiveSync(callback) {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    const handler = () => cbRef.current?.();
    window.addEventListener(LIVE_SYNC_EVENT, handler);
    return () => window.removeEventListener(LIVE_SYNC_EVENT, handler);
  }, []);
}
