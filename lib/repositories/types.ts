import type { Database, Session } from '../types';

/**
 * The persistence boundary. The UI never touches storage directly — it goes
 * through services, which read and write through a repository.
 *
 * Today: `localRepository` keeps the whole demo dataset in localStorage.
 * Next phase: a `supabaseRepository` implementing the same contract (backed
 * by Supabase Postgres + Auth + Storage, with RLS) can be swapped in via
 * NEXT_PUBLIC_DATA_SOURCE without rebuilding any screen.
 */
export interface DataRepository {
  readonly name: string;
  load(): Database | null;
  save(db: Database): void;
  clear(): void;
}

export interface SessionRepository {
  get(): Session | null;
  set(session: Session): void;
  clear(): void;
}
