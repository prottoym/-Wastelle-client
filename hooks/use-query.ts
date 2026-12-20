"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { api, ApiError } from "@/lib/api";

type Query = Record<string, string | number | boolean | undefined | null>;

interface Options {
  query?: Query;
  auth?: boolean;
  enabled?: boolean;
}

/** Tiny data-fetching hook with loading / error / refetch. */
export function useQuery<T>(path: string | null, options: Options = {}) {
  const { query, auth = true, enabled = true } = options;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(true);
  const queryKey = JSON.stringify(query ?? {});
  const reqId = useRef(0);

  const run = useCallback(async () => {
    if (!path || !enabled) return;
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    try {
      const res = await api<T>(path, { query: JSON.parse(queryKey), auth });
      if (id === reqId.current) setData(res);
    } catch (e) {
      if (id === reqId.current) {
        setError(e instanceof ApiError ? e : new ApiError("Something went wrong", 0));
      }
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  }, [path, queryKey, auth, enabled]);

  useEffect(() => {
    run();
  }, [run]);

  return { data, error, loading, refetch: run, setData };
}

/** Debounce a changing value (for search inputs). */
export function useDebounced<T>(value: T, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
