import { useEffect, type Dispatch, type SetStateAction } from "react";

// Keep open schedules current without repeating checkout verification or interrupting edits.
export function useDashboardSync<T>(enabled: boolean, snapshot: T | undefined,
  load: () => Promise<T>, update: Dispatch<SetStateAction<T | undefined>>) {
  useEffect(() => {
    if (!enabled || !snapshot) return;
    let active = true;
    let loading = false;
    async function sync() {
      if (document.hidden || loading) return;
      loading = true;
      try {
        const current = await load();
        if (active) update(previous => previous === snapshot ? current : previous);
      } catch {
        // Keep the last successful view during a transient outage and retry on the next tick.
      } finally { loading = false; }
    }
    const timer = setInterval(sync, 30000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [enabled, snapshot, load, update]);
}
