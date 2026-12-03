'use client';

import { useDb, useSession } from '@/lib/store/store';

export function useCurrentStudent() {
  const db = useDb();
  const session = useSession();
  const student = db.students.find((s) => s.id === session?.studentId) ?? null;
  return { db, session, student };
}
