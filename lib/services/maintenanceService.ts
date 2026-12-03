import { MAINTENANCE_STATUS } from '../labels';
import { commit } from '../store/store';
import type { Database, MaintenanceStatus, MaintenanceTask, Priority } from '../types';
import { nowISO, uid } from '../utils';
import { currentActor, findOrThrow, logActivity, notifyStaff, notifyStudent, required, ServiceError } from './core';

/** Finishing a task raised from a complaint resolves that complaint, so the student can confirm the fix. */
function resolveLinkedComplaint(db: Database, task: MaintenanceTask) {
  if (!task.complaintId) return;
  const c = db.complaints.find((x) => x.id === task.complaintId);
  if (!c || !['submitted', 'reviewed', 'assigned', 'in_progress', 'reopened'].includes(c.status)) return;
  const now = nowISO();
  c.status = 'resolved';
  c.updatedAt = now;
  if (!c.assignedStaffId) c.assignedStaffId = task.assignedStaffId;
  c.timeline.push({ status: 'resolved', at: now, by: currentActor().name, note: `Maintenance task ${task.code} completed.` });
  logActivity(db, 'Complaint updated', 'Complaint', c.id, `${c.code} → Resolved (via ${task.code})`);
  notifyStudent(db, c.studentId, 'complaint', 'Complaint resolved', `${c.code} has been resolved. Please confirm or reopen it.`, '/student/complaints');
}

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
      if (prev !== 'completed' && t.status === 'completed') resolveLinkedComplaint(db, t);
      logActivity(db, prev !== t.status ? 'Maintenance status changed' : 'Maintenance updated', 'Maintenance', t.id, `${t.code} · ${t.title}${prev !== t.status ? ` → ${MAINTENANCE_STATUS[t.status].label}` : ''}`);
      return t;
    }
    if (input.complaintId) {
      const open = db.maintenance.find((m) => m.complaintId === input.complaintId && m.status !== 'completed');
      if (open) throw new ServiceError(`${open.code} is already open for this complaint.`);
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
    if (t.status === status) throw new ServiceError(`${t.code} is already ${MAINTENANCE_STATUS[status].label.toLowerCase()}.`);
    const prev = t.status;
    t.status = status;
    if (prev !== 'completed' && status === 'completed') resolveLinkedComplaint(db, t);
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
