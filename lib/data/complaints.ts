// Mock complaints data
export interface Complaint {
  id: string;
  complaintNumber: string;
  studentId: string;
  studentName: string;
  category: 'electrical' | 'plumbing' | 'cleaning' | 'food' | 'internet' | 'room' | 'furniture' | 'laundry' | 'security' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  subject: string;
  description: string;
  location: string;
  status: 'submitted' | 'reviewed' | 'assigned' | 'in_progress' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export const mockComplaints: Complaint[] = [
  {
    id: '1',
    complaintNumber: 'COMP20261203001',
    studentId: '1',
    studentName: 'Rahul Sharma',
    category: 'electrical',
    priority: 'high',
    subject: 'Ceiling fan not working',
    description: 'The ceiling fan in room 203 is not working since yesterday evening.',
    location: 'BHA - Block A - Room 203',
    status: 'in_progress',
    createdAt: '2026-12-02T10:30:00',
    updatedAt: '2026-12-03T09:00:00',
  },
  {
    id: '2',
    complaintNumber: 'COMP20261203002',
    studentId: '2',
    studentName: 'Priya Reddy',
    category: 'cleaning',
    priority: 'medium',
    subject: 'Washroom cleaning required',
    description: 'Common washroom on 1st floor needs cleaning.',
    location: 'GHA - Block B - Floor 1',
    status: 'submitted',
    createdAt: '2026-12-03T08:15:00',
    updatedAt: '2026-12-03T08:15:00',
  },
];

export const getComplaints = (): Complaint[] => mockComplaints;

export const getComplaintById = (id: string): Complaint | undefined => {
  return mockComplaints.find(c => c.id === id);
};

export const getComplaintsByStatus = (status: string): Complaint[] => {
  return mockComplaints.filter(c => c.status === status);
};

export const getComplaintStats = () => {
  const total = mockComplaints.length;
  const submitted = mockComplaints.filter(c => c.status === 'submitted').length;
  const inProgress = mockComplaints.filter(c => c.status === 'in_progress' || c.status === 'assigned').length;
  const resolved = mockComplaints.filter(c => c.status === 'resolved' || c.status === 'closed').length;
  
  return { total, submitted, inProgress, resolved };
};
