'use client';

import { BedDouble, User } from 'lucide-react';
import type { Bed, Student } from '@/lib/types';
import { cn } from '@/lib/utils';

/** A visual map of the beds in a room — occupied, yours, or vacant. */
export function RoomBeds({
  beds,
  highlightStudentId,
  onSelectBed,
  selectedBedId,
  disabled,
}: {
  beds: { bed: Bed; student: Student | null }[];
  highlightStudentId?: string;
  onSelectBed?: (bedId: string) => void;
  selectedBedId?: string;
  disabled?: boolean;
}) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {beds.map(({ bed, student }) => {
        const mine = student && student.id === highlightStudentId;
        const vacant = !student;
        const selectable = !!onSelectBed && vacant && !disabled;
        const selected = selectedBedId === bed.id;
        const Tag = selectable ? 'button' : 'div';
        return (
          <li key={bed.id}>
            <Tag
              {...(selectable ? { type: 'button' as const, onClick: () => onSelectBed!(bed.id), 'aria-pressed': selected } : {})}
              className={cn(
                'flex h-full w-full flex-col rounded-lg border p-3 text-left transition-colors',
                mine && 'border-brand-600 bg-brand-50',
                !mine && student && 'border-paper-200 bg-paper-100',
                vacant && 'border-dashed border-emerald-300 bg-white',
                selectable && 'hover:border-emerald-600 hover:bg-emerald-50',
                selected && 'border-solid border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600',
              )}
            >
              <span className="flex items-center justify-between">
                <span className="text-2xs font-semibold uppercase tracking-wider text-ink-400">Bed {bed.label}</span>
                {vacant ? <BedDouble className="h-4 w-4 text-emerald-600" aria-hidden /> : <User className={cn('h-4 w-4', mine ? 'text-brand-600' : 'text-ink-400')} aria-hidden />}
              </span>
              <span className={cn('mt-2 truncate text-sm font-semibold', vacant ? 'text-emerald-700' : 'text-ink-900')}>{student ? (mine ? 'You' : student.name) : 'Vacant'}</span>
              {student && !mine && <span className="truncate text-2xs text-ink-400">{student.deptCode} · Year {student.year}</span>}
            </Tag>
          </li>
        );
      })}
    </ul>
  );
}
