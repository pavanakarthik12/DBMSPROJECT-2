import { localRepository, localSessionRepository } from './mock/localRepository';
import type { DataRepository, SessionRepository } from './types';

/**
 * Selects the active repository. Only "mock" exists in this phase; a
 * Supabase implementation will be registered here later.
 */
const source = process.env.NEXT_PUBLIC_DATA_SOURCE ?? 'mock';

export const dataRepository: DataRepository = source === 'mock' ? localRepository : localRepository;
export const sessionRepository: SessionRepository = localSessionRepository;

export const IS_DEMO = (process.env.NEXT_PUBLIC_DEMO_MODE ?? 'true') !== 'false';
