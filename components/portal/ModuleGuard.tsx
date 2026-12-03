'use client';

import type { ReactNode } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { canAccess, type AdminModule } from '@/lib/auth/permissions';
import { ROLE_LABEL } from '@/lib/labels';
import { useSession } from '@/lib/store/store';

/** Shows a friendly no-access state when the signed-in role can't open a module. */
export function ModuleGuard({ module, children }: { module: AdminModule; children: ReactNode }) {
  const session = useSession();
  if (!canAccess(session?.role, module)) {
    return (
      <div className="card">
        <EmptyState
          art="lock"
          title="You don't have access to this section"
          description={`${session ? ROLE_LABEL[session.role] : 'This'} accounts can't open ${module}. Ask an administrator if you need it.`}
          action={<ButtonLink href="/admin" variant="secondary">Back to dashboard</ButtonLink>}
        />
      </div>
    );
  }
  return <>{children}</>;
}
