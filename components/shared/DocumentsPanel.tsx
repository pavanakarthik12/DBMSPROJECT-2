'use client';

import { useState } from 'react';
import { FileText, Trash2, Upload } from 'lucide-react';
import { Button, IconButton } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Display';
import { EmptyState } from '@/components/ui/EmptyState';
import { SelectInput, TextInput } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Overlay';
import { useAction } from '@/lib/hooks';
import { DOCUMENT_TYPE } from '@/lib/labels';
import { addDocument, deleteDocument, setDocumentStatus } from '@/lib/services/documentService';
import { useDb } from '@/lib/store/store';
import type { DocumentType } from '@/lib/types';
import { formatDate } from '@/lib/utils';

/** Document records for one student. Staff can verify/reject; students can upload and delete pending ones. */
export function DocumentsPanel({ studentId, staff }: { studentId: string; staff?: boolean }) {
  const db = useDb();
  const docs = db.documents.filter((d) => d.studentId === studentId);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: 'medical' as DocumentType, name: '', fileName: '', sizeKb: 0 });
  const action = useAction();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await action.run(() => addDocument({ studentId, ...form }), 'Document uploaded. The office will verify it.');
    if (r) {
      setOpen(false);
      setForm({ type: 'medical', name: '', fileName: '', sizeKb: 0 });
    }
  };

  return (
    <div>
      {docs.length === 0 ? (
        <EmptyState compact art="inbox" title="No documents" description="Hostel agreement, ID proof and medical documents are stored here." />
      ) : (
        <ul className="divide-y divide-paper-100">
          {docs.map((d) => (
            <li key={d.id} className="flex items-center gap-3 px-5 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-paper-100 text-ink-600">
                <FileText className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink-900">{d.name}</p>
                <p className="truncate text-xs text-ink-500">
                  {DOCUMENT_TYPE[d.type]} · {d.fileName} · {(d.sizeKb / 1024).toFixed(1)} MB · {formatDate(d.uploadedAt)}
                </p>
              </div>
              <Badge tone={d.status === 'verified' ? 'success' : d.status === 'rejected' ? 'danger' : 'warning'} dot>
                {d.status}
              </Badge>
              {staff && d.status !== 'verified' && (
                <Button size="sm" variant="secondary" onClick={() => action.run(() => setDocumentStatus(d.id, 'verified'), 'Document verified.')}>
                  Verify
                </Button>
              )}
              {staff && d.status === 'pending' && (
                <Button size="sm" variant="ghost" onClick={() => action.run(() => setDocumentStatus(d.id, 'rejected'), 'Document rejected.')}>
                  Reject
                </Button>
              )}
              {!staff && d.status !== 'verified' && (
                <IconButton label={`Delete ${d.name}`} onClick={() => action.run(() => deleteDocument(d.id), 'Document deleted.')}>
                  <Trash2 className="h-4 w-4" />
                </IconButton>
              )}
            </li>
          ))}
        </ul>
      )}
      {!staff && (
        <div className="border-t border-paper-100 px-5 py-3">
          <Button size="sm" variant="secondary" icon={<Upload className="h-4 w-4" />} onClick={() => setOpen(true)}>
            Upload document
          </Button>
        </div>
      )}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Upload a document"
        description="PDF, JPG or PNG up to 5 MB. Demo mode stores file details only."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="doc-form" loading={action.pending}>
              Upload
            </Button>
          </>
        }
      >
        <form id="doc-form" onSubmit={submit} className="space-y-4" noValidate>
          <SelectInput label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as DocumentType })} options={(Object.keys(DOCUMENT_TYPE) as DocumentType[]).map((t) => ({ value: t, label: DOCUMENT_TYPE[t] }))} />
          <TextInput label="Document name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={action.errorFor('name')} placeholder="e.g. Medical fitness certificate" />
          <div>
            <span className="label">File</span>
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-paper-300 bg-paper px-3 py-3 text-sm text-ink-600 hover:border-ink-300">
              <Upload className="h-4 w-4" aria-hidden />
              <span className="truncate">{form.fileName || 'Choose a file'}</span>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setForm({ ...form, fileName: f.name, sizeKb: Math.round(f.size / 1024), name: form.name || f.name.replace(/\.[^.]+$/, '') });
                }}
              />
            </label>
            {action.errorFor('file') && <p className="mt-1 text-xs font-medium text-brand-700">{action.errorFor('file')}</p>}
          </div>
        </form>
      </Modal>
    </div>
  );
}
