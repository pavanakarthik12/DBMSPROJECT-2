/**
 * Domain model for VJIT Hostel.
 * These types are the contract between the UI, the services and whichever
 * repository is active (mock/localStorage today, Supabase later). Field names
 * map 1:1 onto the tables in supabase/schema.sql where possible.
 */

export type Role =
  | 'student'
  | 'admin'
  | 'super_admin'
  | 'warden'
  | 'assistant_warden'
  | 'mess_manager'
  | 'maintenance_manager'
  | 'accountant';

export type StaffRole =
  | 'warden'
  | 'assistant_warden'
  | 'mess_manager'
  | 'maintenance_manager'
  | 'accountant'
  | 'security'
  | 'cleaning'
  | 'electrician'
  | 'plumber'
  | 'admin';

export type Gender = 'male' | 'female';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type FoodPreference = 'veg' | 'non_veg' | 'jain' | 'other';
export type RecordStatus = 'active' | 'inactive';

export interface User {
  id: string;
  email: string;
  /** Demo only. Supabase Auth will own credentials in production. */
  password: string;
  role: Role;
  name: string;
  studentId?: string;
  staffId?: string;
  active: boolean;
}

export interface Guardian {
  name: string;
  relationship: string;
  phone: string;
  altPhone: string;
  email: string;
  address: string;
}

export interface Student {
  id: string;
  code: string;
  rollNumber: string;
  name: string;
  gender: Gender;
  dob: string;
  bloodGroup: BloodGroup;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  college: string;
  department: string;
  deptCode: string;
  course: string;
  year: number;
  semester: number;
  section: string;
  admissionYear: number;
  guardian: Guardian;
  emergencyContact: { name: string; phone: string; relationship: string };
  foodPreference: FoodPreference;
  status: RecordStatus;
  joinedAt: string;
}

export interface Hostel {
  id: string;
  name: string;
  code: string;
  type: 'boys' | 'girls';
  description: string;
  wardenId?: string;
  active: boolean;
}

export interface Block {
  id: string;
  hostelId: string;
  name: string;
  code: string;
}

export interface Floor {
  id: string;
  blockId: string;
  number: number;
  label: string;
}

export type RoomStatusOverride = 'maintenance' | 'reserved' | 'inactive';
export type RoomStatus = 'available' | 'partial' | 'full' | RoomStatusOverride;

export interface Room {
  id: string;
  hostelId: string;
  blockId: string;
  floorId: string;
  number: string; // e.g. "B-203"
  capacity: number;
  statusOverride: RoomStatusOverride | null;
  amenities: string[];
  notes: string;
}

export interface Bed {
  id: string;
  roomId: string;
  label: string; // "01"
}

export type AllocationStatus = 'active' | 'transferred' | 'vacated';

export interface Allocation {
  id: string;
  studentId: string;
  roomId: string;
  bedId: string;
  startDate: string;
  endDate: string | null;
  status: AllocationStatus;
  allocatedBy: string;
}

export interface RoomHistoryEntry {
  id: string;
  studentId: string;
  kind: 'allocated' | 'transferred' | 'vacated';
  fromRoomId: string | null;
  fromBedId: string | null;
  toRoomId: string | null;
  toBedId: string | null;
  date: string;
  reason: string;
  changedBy: string;
}

export type ComplaintCategory =
  | 'electrical'
  | 'plumbing'
  | 'cleaning'
  | 'food'
  | 'internet'
  | 'room'
  | 'furniture'
  | 'laundry'
  | 'security'
  | 'other';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type ComplaintStatus =
  | 'submitted'
  | 'reviewed'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'confirmed'
  | 'reopened';

export interface TimelineEvent {
  status: ComplaintStatus;
  at: string;
  by: string;
  note?: string;
}

export interface Complaint {
  id: string;
  code: string;
  studentId: string;
  roomId: string | null;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: Priority;
  status: ComplaintStatus;
  assignedStaffId: string | null;
  attachmentName: string | null;
  createdAt: string;
  updatedAt: string;
  timeline: TimelineEvent[];
}

export type LeaveType = 'home_visit' | 'personal' | 'medical' | 'emergency' | 'other';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'clarification' | 'cancelled';

export interface LeaveRequest {
  id: string;
  code: string;
  studentId: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  departureTime: string;
  returnTime: string;
  destination: string;
  reason: string;
  emergencyContact: string;
  documentName: string | null;
  status: LeaveStatus;
  reviewNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export type MealKey = 'breakfast' | 'lunch' | 'snacks' | 'dinner';
export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface MenuEntry {
  items: string[];
  special?: string;
}

export type WeeklyMenu = Record<DayKey, Record<MealKey, MenuEntry>>;

export interface FoodFeedback {
  id: string;
  studentId: string;
  date: string;
  meal: MealKey;
  taste: number;
  quality: number;
  quantity: number;
  hygiene: number;
  overall: number;
  comment: string;
  createdAt: string;
}

export type NoticePriority = 'normal' | 'important' | 'urgent';
export type NoticeAudience = 'all' | 'students' | 'staff' | 'boys' | 'girls';
export type NoticeStatus = 'draft' | 'published' | 'archived';

export interface Notice {
  id: string;
  title: string;
  body: string;
  priority: NoticePriority;
  audience: NoticeAudience;
  publishDate: string;
  expiryDate: string | null;
  status: NoticeStatus;
  createdBy: string;
  createdAt: string;
  /** True once the audience has been notified (scheduled notices are announced when their publish date arrives). */
  announced?: boolean;
}

export type NotificationKind =
  | 'complaint'
  | 'leave'
  | 'notice'
  | 'payment'
  | 'food'
  | 'room'
  | 'maintenance'
  | 'system';

export interface AppNotification {
  id: string;
  /** a user id, or "staff" for every staff/admin account */
  recipient: string;
  kind: NotificationKind;
  title: string;
  body: string;
  link: string;
  readBy: string[];
  createdAt: string;
}

export type PaymentType = 'hostel' | 'mess' | 'other';
export type PaymentStatus = 'paid' | 'partial' | 'pending' | 'overdue';

export interface PaymentTransaction {
  id: string;
  amount: number;
  date: string;
  method: 'UPI' | 'Net Banking' | 'Card' | 'Cash' | 'DD';
  reference: string;
  recordedBy: string;
}

export interface Payment {
  id: string;
  studentId: string;
  type: PaymentType;
  title: string;
  amount: number;
  dueDate: string;
  transactions: PaymentTransaction[];
}

export interface Staff {
  id: string;
  name: string;
  role: StaffRole;
  phone: string;
  email: string;
  hostelId: string | null;
  shift: 'Day' | 'Night' | 'General';
  status: RecordStatus;
  joinedAt: string;
}

export type MaintenanceStatus = 'pending' | 'assigned' | 'in_progress' | 'completed';

export interface MaintenanceTask {
  id: string;
  code: string;
  title: string;
  description: string;
  location: string;
  roomId: string | null;
  priority: Priority;
  assignedStaffId: string | null;
  dueDate: string;
  status: MaintenanceStatus;
  complaintId: string | null;
  createdAt: string;
  completedAt: string | null;
}

export type DocumentType = 'agreement' | 'id_proof' | 'medical' | 'leave' | 'photo' | 'other';

export interface StudentDocument {
  id: string;
  studentId: string;
  type: DocumentType;
  name: string;
  fileName: string;
  sizeKb: number;
  status: 'verified' | 'pending' | 'rejected';
  uploadedAt: string;
}

export interface ActivityEntry {
  id: string;
  actorName: string;
  actorRole: Role | 'system';
  action: string;
  entity: string;
  entityId: string | null;
  details: string;
  at: string;
}

export interface GateTimings {
  weekdayOpen: string;
  weekdayClose: string;
  weekendOpen: string;
  weekendClose: string;
  holidayNote: string;
  special: { id: string; date: string; label: string; close: string }[];
}

export interface Settings {
  collegeName: string;
  hostelName: string;
  address: string;
  supportEmail: string;
  supportPhone: string;
  emergencyPhone: string;
  academicYear: string;
  semester: string;
  mealTimings: Record<MealKey, { start: string; end: string }>;
  /** Meal opt-out: minutes before a meal starts after which it can no longer be skipped. */
  mealOptOutCutoffMinutes: number;
  /** Estimated cost of one plate, used for the food-saved figure. */
  plateCost: number;
  gate: GateTimings;
  complaintCategories: ComplaintCategory[];
  leaveTypes: LeaveType[];
  foodPreferences: FoodPreference[];
}

/** A student telling the mess they will skip one meal (meals on approved leave are skipped automatically). */
export interface MealOptOut {
  id: string;
  studentId: string;
  date: string;
  meal: MealKey;
  createdAt: string;
}

export interface Database {
  version: number;
  seededAt: string;
  users: User[];
  students: Student[];
  hostels: Hostel[];
  blocks: Block[];
  floors: Floor[];
  rooms: Room[];
  beds: Bed[];
  allocations: Allocation[];
  roomHistory: RoomHistoryEntry[];
  complaints: Complaint[];
  leaves: LeaveRequest[];
  menu: WeeklyMenu;
  feedback: FoodFeedback[];
  mealOptOuts: MealOptOut[];
  notices: Notice[];
  notifications: AppNotification[];
  payments: Payment[];
  staff: Staff[];
  maintenance: MaintenanceTask[];
  documents: StudentDocument[];
  activity: ActivityEntry[];
  settings: Settings;
}

export interface Session {
  userId: string;
  role: Role;
  name: string;
  email: string;
  studentId?: string;
  staffId?: string;
  startedAt: string;
}
