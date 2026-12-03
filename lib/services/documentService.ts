import { DOCUMENT_TYPE } from '../labels';
import { commit } from '../store/store';
import type { DocumentType, StudentDocument } from '../types';
import { nowISO, uid } from '../utils';
import { findOrThrow, logActivity, notifyStaff, notifyStudent, required, ServiceError } from './core';

const MAX_KB = 5 * 1024;
const ALLOWED = /\.(pdf|jpe?g|png)$/i;

/**
 * Demo mode stores document metadata only. When Supabase Storage is added,
 * the file itself will be uploaded to a private bucket and this record will
 * hold its storage path.
 */
export function addDocument(input: { studentId: string; type: DocumentType; name: string; fileName: string; sizeKb: number }) {
  return commit((db) => {
    const student = findOrThrow(db.students, input.studentId, 'Student');
    required(input.name, 'Document name', 'name');
    required(input.fileName, 'File', 'file');
    if (!ALLOWED.test(input.fileName)) throw new ServiceError('Upload a PDF, JPG or PNG file.', 'file');
    if (input.sizeKb > MAX_KB) throw new ServiceError('Files must be smaller than 5 MB.', 'file');
    const doc: StudentDocument = { id: uid('doc'), ...input, name: input.name.trim(), status: 'pending', uploadedAt: nowISO() };
    db.documents.unshift(doc);
    logActivity(db, 'Document uploaded', 'Document', doc.id, `${student.name} · ${DOCUMENT_TYPE[input.type]}`);
    notifyStaff(db, 'system', 'Document awaiting verification', `${student.name} uploaded ${doc.name}.`, `/admin/students/${student.id}`);
    return doc;
  });
}

export function setDocumentStatus(id: string, status: StudentDocument['status']) {
  return commit((db) => {
    const doc = findOrThrow(db.documents, id, 'Document');
    doc.status = status;
    logActivity(db, status === 'verified' ? 'Document verified' : 'Document rejected', 'Document', id, doc.name);
    notifyStudent(db, doc.studentId, 'system', `Document ${status}`, `${doc.name} was ${status}.`, '/student/profile');
    return doc;
  });
}

export function deleteDocument(id: string) {
  return commit((db) => {
    const doc = findOrThrow(db.documents, id, 'Document');
    if (doc.status === 'verified') throw new ServiceError('Verified documents cannot be deleted. Ask the hostel office.');
    db.documents = db.documents.filter((d) => d.id !== id);
    logActivity(db, 'Document deleted', 'Document', id, doc.name);
  });
}
