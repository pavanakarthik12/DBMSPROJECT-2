'use client';

import { useSyncExternalStore } from 'react';
import { buildSeed } from '../data/seed';
import { dataRepository, sessionRepository } from '../repositories';
import { STORAGE_KEYS } from '../repositories/mock/localRepository';
import type { Database, Session } from '../types';

/**
 * A tiny external store holding the whole demo database plus the session.
 * Services mutate it through `commit`, which persists through the active
 * repository and notifies every subscribed screen — so a change made in the
 * admin portal is immediately visible in the student portal (and in other
 * open tabs, via the storage event).
 */

type Listener = () => void;
const listeners = new Set<Listener>();

let db: Database | null = null;
let session: Session | null = null;
let sessionLoaded = false;
let serverSnapshot: Database | null = null;

function emit() {
  for (const l of listeners) l();
}

/** Stored data written by an older build may be missing collections or settings; it is rebuilt rather than crashing a screen. */
function isComplete(stored: Database, fresh: Database) {
  const has = (obj: object, keys: string[]) => keys.every((k) => k in obj && (obj as Record<string, unknown>)[k] !== undefined);
  return has(stored, Object.keys(fresh)) && has(stored.settings ?? {}, Object.keys(fresh.settings));
}

function ensureDb(): Database {
  if (db) return db;
  const stored = dataRepository.load();
  const fresh = stored ? buildSeed() : null;
  if (stored && fresh && isComplete(stored, fresh)) {
    db = stored;
  } else if (fresh) {
    db = fresh;
    dataRepository.save(db);
  } else {
    db = buildSeed();
    dataRepository.save(db);
  }
  return db;
}

function getServerDb(): Database {
  if (!serverSnapshot) serverSnapshot = buildSeed();
  return serverSnapshot;
}

export function getDb(): Database {
  if (typeof window === 'undefined') return getServerDb();
  return ensureDb();
}

/** Apply a mutation to a copy of the database, persist it and notify. */
export function commit<T>(mutator: (draft: Database) => T): T {
  const draft = structuredClone(getDb());
  const result = mutator(draft);
  db = draft;
  dataRepository.save(draft);
  emit();
  return result;
}

export function resetDatabase() {
  db = buildSeed();
  dataRepository.save(db);
  emit();
}

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Keep multiple tabs in sync (e.g. admin in one tab, student in another).
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.DB_KEY) {
      db = dataRepository.load() ?? db;
      emit();
    }
    if (e.key === STORAGE_KEYS.SESSION_KEY) {
      session = sessionRepository.get();
      emit();
    }
  });
}

export function useDb(): Database {
  return useSyncExternalStore(subscribe, getDb, getServerDb);
}

// ───────────── session ─────────────

export function getSession(): Session | null {
  if (typeof window === 'undefined') return null;
  if (!sessionLoaded) {
    session = sessionRepository.get();
    sessionLoaded = true;
  }
  return session;
}

export function setSession(next: Session | null) {
  session = next;
  sessionLoaded = true;
  if (next) sessionRepository.set(next);
  else sessionRepository.clear();
  emit();
}

const getServerSession = () => null;

export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, getSession, getServerSession);
}

const getHydrated = () => true;
const getServerHydrated = () => false;

/** false during SSR and the hydration pass, true afterwards. */
export function useHydrated() {
  return useSyncExternalStore(subscribe, getHydrated, getServerHydrated);
}
