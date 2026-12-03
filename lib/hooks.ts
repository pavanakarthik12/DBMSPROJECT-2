'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { errorMessage, ServiceError } from './services/core';

/**
 * Runs a service call with a brief pending state, a success toast and
 * friendly error handling. Field-level errors are returned so forms can
 * highlight the offending input.
 */
export function useAction({ latency = 280 }: { latency?: number } = {}) {
  const [pending, setPending] = useState(false);
  const [fieldError, setFieldError] = useState<{ field?: string; message: string } | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(async <T,>(fn: () => T, success?: string | ((result: T) => string)): Promise<T | undefined> => {
    setPending(true);
    setFieldError(null);
    // A short, realistic latency so loading states are visible in demo mode.
    await new Promise((r) => setTimeout(r, latency));
    try {
      const result = fn();
      if (success) toast.success(typeof success === 'function' ? success(result) : success);
      // Void services resolve to `true` so callers can test for success uniformly.
      return (result === undefined ? (true as unknown as T) : result);
    } catch (err) {
      const message = errorMessage(err);
      if (mounted.current) setFieldError({ field: err instanceof ServiceError ? err.field : undefined, message });
      toast.error(message);
      return undefined;
    } finally {
      if (mounted.current) setPending(false);
    }
  }, [latency]);

  const errorFor = useCallback((field: string) => (fieldError?.field === field ? fieldError.message : undefined), [fieldError]);

  return { run, pending, fieldError, errorFor, clearError: () => setFieldError(null) };
}

/** Current time, re-rendering every `intervalMs`. Null until mounted (avoids hydration mismatch). */
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(t);
  }, [intervalMs]);
  return now;
}

/**
 * Reads a query-string parameter once on mount (e.g. ?new=1 deep links)
 * without forcing the page into dynamic rendering. Pass a key that changes
 * (like the pathname + search) to re-read after client navigation.
 */
export function useQueryParam(name: string) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => {
    const read = () => setValue(new URLSearchParams(window.location.search).get(name));
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [name]);
  return value;
}

export function useDebounced<T>(value: T, ms = 200) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return v;
}
