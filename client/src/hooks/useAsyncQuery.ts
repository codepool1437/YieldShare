import { useCallback, useEffect, useState } from "react";
import { getAuthErrorMessage } from "../services/auth.service";

/** Abort outdated reads and ignore any results that arrive after cleanup. */
export function useAsyncQuery<T>(fetcher: (signal: AbortSignal) => Promise<T>, delay = 0) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision(value => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetcher(controller.signal);
        if (!controller.signal.aborted) setData(response);
      } catch (err) {
        if (!controller.signal.aborted) setError(getAuthErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, delay);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [fetcher, delay, revision]);

  return { data, setData, loading, error, reload };
}
