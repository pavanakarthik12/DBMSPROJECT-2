import { DB_VERSION } from '../../data/seed';
import type { Database, Session } from '../../types';
import type { DataRepository, SessionRepository } from '../types';

const DB_KEY = 'vjit-hostel:db';
const SESSION_KEY = 'vjit-hostel:session';

const hasStorage = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

export const localRepository: DataRepository = {
  name: 'mock-localStorage',
  load() {
    if (!hasStorage()) return null;
    try {
      const raw = window.localStorage.getItem(DB_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Database;
      // Discard data written by an older schema version.
      if (!parsed || parsed.version !== DB_VERSION) return null;
      return parsed;
    } catch {
      return null;
    }
  },
  save(db) {
    if (!hasStorage()) return;
    try {
      window.localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (err) {
      console.warn('[vjit-hostel] could not persist demo data', err);
    }
  },
  clear() {
    if (!hasStorage()) return;
    window.localStorage.removeItem(DB_KEY);
  },
};

export const localSessionRepository: SessionRepository = {
  get() {
    if (!hasStorage()) return null;
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      return null;
    }
  },
  set(session) {
    if (!hasStorage()) return;
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  },
  clear() {
    if (!hasStorage()) return;
    window.localStorage.removeItem(SESSION_KEY);
  },
};

export const STORAGE_KEYS = { DB_KEY, SESSION_KEY };
