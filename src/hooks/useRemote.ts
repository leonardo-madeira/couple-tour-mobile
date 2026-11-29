import { useCallback, useEffect, useRef, useState } from "react";
import { useIsFocused } from "@react-navigation/native";
import { ApiError, errorMessage } from "../api/client";
import { useSession } from "../context/SessionContext";
export function useRemote<T>(
  load: (signal: AbortSignal) => Promise<T>,
  enabled = true,
) {
  const { session, revision, signOut, isCurrent } = useSession();
  const focused = useIsFocused();
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const loader = useRef(load);
  loader.current = load;
  useEffect(() => {
    if (!enabled || !focused) return;
    const controller = new AbortController();
    const token = session?.token;
    setLoading(true);
    setError(null);
    loader
      .current(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setData(value);
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return;
        if (
          failure instanceof ApiError &&
          failure.status === 401 &&
          token &&
          isCurrent(token)
        )
          signOut();
        else setError(errorMessage(failure));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [session?.token, revision, focused, enabled, retry, signOut, isCurrent]);
  const reload = useCallback(() => setRetry((value) => value + 1), []);
  return { data, loading, error, reload };
}
