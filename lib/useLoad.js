"use client";
import { useCallback, useEffect, useState } from "react";

export function useLoad(loader, deps) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps);
  const reload = useCallback(async () => {
    setLoading(true);
    try { setData(await run()); setError(null); } catch (e) { setError(e.message || String(e)); }
    setLoading(false);
  }, [run]);
  useEffect(() => { reload(); }, [reload]);
  return [data, reload, loading, error];
}

export const must = ({ data, error }) => { if (error) throw error; return data; };
