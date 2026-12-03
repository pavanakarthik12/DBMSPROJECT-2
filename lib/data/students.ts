// Mock student data for VJIT Hostel Management System
export interface Student {
  id: string;
  studentId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  year: number;
  semester: number;
  hostelId: string;
  blockId: string;
  roomId: string;
  bedId: string;
  hostelStatus: 'allocated' | 'not_allocated' | 'vacated';
  foodPreference: 'vegetarian' | 'non_vegetarian';
  profilePhoto?: string;
  bloodGroup?: string;
  parentName: string;
  parentPhone: string;
  emergencyContact: string;
}

export const mockStudents: Student[] = [
  {
    id: '1',
    studentId: 'VJIT2024001',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@vjit.ac.in',
    phone: '9876543210',
    department: 'Computer Science & Engineering',
    year: 2,
    semester: 4,
    hostelId: 'bha',
    blockId: 'block-a',
    roomId: 'room-203',
    bedId: 'bed-1',
    hostelStatus: 'allocated',
    foodPreference: 'vegetarian',
    bloodGroup: 'O+',
    parentName: 'Rajesh Sharma',
    parentPhone: '9876543211',
    emergencyContact: '9876543211',
  },
  {
    id: '2',
    studentId: 'VJIT2024002',
    name: 'Priya Reddy',
    email: 'priya.reddy@vjit.ac.in',
    phone: '9876543220',
    department: 'Electronics & Communication',
    year: 3,
    semester: 6,
    hostelId: 'gha',
    blockId: 'block-b',
    roomId: 'room-105',
    bedId: 'bed-2',
    hostelStatus: 'allocated',
    foodPreference: 'non_vegetarian',
    bloodGroup: 'A+',
    parentName: 'Venkat Reddy',
    parentPhone: '9876543221',
    emergencyContact: '9876543221',
  },
  {
    id: '3',
    studentId: 'VJIT2024003',
    name: 'Arjun Kumar',
    email: 'arjun.kumar@vjit.ac.in',
    phone: '9876543230',
    department: 'Information Technology',
    year: 1,
    semester: 2,
    hostelId: 'bha',
    blockId: 'block-c',
    roomId: 'room-301',
    bedId: 'bed-3',
    hostelStatus: 'allocated',
    foodPreference: 'vegetarian',
    bloodGroup: 'B+',
    parentName: 'Suresh Kumar',
    parentPhone: '9876543231',
    emergencyContact: '9876543231',
  },
];

export const getDemoStudent = (): Student => mockStudents[0];

export const getAllStudents = (): Student[] => mockStudents;

export const getStudentById = (id: string): Student | undefined => {
  return mockStudents.find(s => s.id === id);
};
