import { MAINTENANCE_STATUS } from '../labels';
import { commit } from '../store/store';
import type { MaintenanceStatus, MaintenanceTask, Priority } from '../types';
import { nowISO, uid } from '../utils';
import { findOrThrow, logActivity, notifyStaff, required, ServiceError } from './core';

export interface MaintenanceInput {
  title: string;
  description: string;
  location: string;
  roomId: string | null;
  priority: Priority;
  assignedStaffId: string | null;
  dueDate: string;
  status: MaintenanceStatus;
  complaintId?: string | null;
}

function validate(input: MaintenanceInput) {
  required(input.title, 'Title', 'title');
  required(input.location, 'Location', 'location');
  required(input.dueDate, 'Due date', 'dueDate');
  if (input.status !== 'pending' && input.status !== 'completed' && !input.assignedStaffId) {
    throw new ServiceError('Assign a staff member before moving the task forward.', 'assignedStaffId');
  }
}

export function saveTask(input: MaintenanceInput & { id?: string }) {
  return commit((db) => {
    validate(input);
    if (input.id) {
      const t = findOrThrow(db.maintenance, input.id, 'Task');
      const prev = t.status;
      Object.assign(t, input, { completedAt: input.status === 'completed' ? t.completedAt ?? nowISO() : null });
      logActivity(db, prev !== t.status ? 'Maintenance status changed' : 'Maintenance updated', 'Maintenance', t.id, `${t.code} · ${t.title}${prev !== t.status ? ` → ${MAINTENANCE_STATUS[t.status].label}` : ''}`);
      return t;
    }
    const seq = db.maintenance.reduce((m, x) => Math.max(m, Number(x.code.replace(/\D/g, '')) || 0), 600) + 1;
    const t: MaintenanceTask = {
      id: uid('mt'),
      code: `MNT-${seq}`,
      ...input,
      complaintId: input.complaintId ?? null,
      createdAt: nowISO(),
      completedAt: input.status === 'completed' ? nowISO() : null,
    };
    db.maintenance.unshift(t);
    logActivity(db, 'Maintenance task created', 'Maintenance', t.id, `${t.code} · ${t.title}`);
    if (t.priority === 'urgent') notifyStaff(db, 'maintenance', 'Urgent maintenance task', `${t.title} at ${t.location}`, '/admin/maintenance');
    return t;
  });
}

export function setTaskStatus(id: string, status: MaintenanceStatus) {
  return commit((db) => {
    const t = findOrThrow(db.maintenance, id, 'Task');
    if (status !== 'pending' && status !== 'completed' && !t.assignedStaffId) throw new ServiceError('Assign a staff member first.');
    t.status = status;
    t.completedAt = status === 'completed' ? nowISO() : null;
    logActivity(db, status === 'completed' ? 'Maintenance completed' : 'Maintenance status changed', 'Maintenance', id, `${t.code} → ${MAINTENANCE_STATUS[status].label}`);
    return t;
  });
}

export function deleteTask(id: string) {
  return commit((db) => {
    const t = findOrThrow(db.maintenance, id, 'Task');
    db.maintenance = db.maintenance.filter((x) => x.id !== id);
    logActivity(db, 'Maintenance task deleted', 'Maintenance', id, t.code);
  });
}
