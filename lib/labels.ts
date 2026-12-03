import type {
  ComplaintCategory,
  ComplaintStatus,
  DayKey,
  DocumentType,
  FoodPreference,
  LeaveStatus,
  LeaveType,
  MaintenanceStatus,
  MealKey,
  NoticeAudience,
  NoticePriority,
  PaymentStatus,
  PaymentType,
  Priority,
  Role,
  RoomStatus,
  StaffRole,
} from './types';

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'brand' | 'ink';

export const ROLE_LABEL: Record<Role, string> = {
  student: 'Student',
  admin: 'Administrator',
  super_admin: 'Super Admin',
  warden: 'Warden',
  assistant_warden: 'Assistant Warden',
  mess_manager: 'Mess Manager',
  maintenance_manager: 'Maintenance Manager',
  accountant: 'Accountant',
};

export const STAFF_ROLE_LABEL: Record<StaffRole, string> = {
  warden: 'Warden',
  assistant_warden: 'Assistant Warden',
  mess_manager: 'Mess Manager',
  maintenance_manager: 'Maintenance Manager',
  accountant: 'Accountant',
  security: 'Security',
  cleaning: 'Cleaning Staff',
  electrician: 'Electrician',
  plumber: 'Plumber',
  admin: 'Administration',
};

export const ROOM_STATUS: Record<RoomStatus, { label: string; tone: Tone }> = {
  available: { label: 'Available', tone: 'success' },
  partial: { label: 'Partially occupied', tone: 'info' },
  full: { label: 'Full', tone: 'ink' },
  maintenance: { label: 'Maintenance', tone: 'warning' },
  reserved: { label: 'Reserved', tone: 'brand' },
  inactive: { label: 'Inactive', tone: 'neutral' },
};

export const COMPLAINT_CATEGORY: Record<ComplaintCategory, string> = {
  electrical: 'Electrical',
  plumbing: 'Plumbing',
  cleaning: 'Cleaning',
  food: 'Food',
  internet: 'Internet',
  room: 'Room',
  furniture: 'Furniture',
  laundry: 'Laundry',
  security: 'Security',
  other: 'Other',
};

export const COMPLAINT_STATUS: Record<ComplaintStatus, { label: string; tone: Tone }> = {
  submitted: { label: 'Submitted', tone: 'neutral' },
  reviewed: { label: 'Reviewed', tone: 'info' },
  assigned: { label: 'Assigned', tone: 'info' },
  in_progress: { label: 'In progress', tone: 'warning' },
  resolved: { label: 'Resolved', tone: 'success' },
  confirmed: { label: 'Closed', tone: 'ink' },
  reopened: { label: 'Reopened', tone: 'danger' },
};

export const COMPLAINT_FLOW: ComplaintStatus[] = ['submitted', 'reviewed', 'assigned', 'in_progress', 'resolved', 'confirmed'];

export const PRIORITY: Record<Priority, { label: string; tone: Tone }> = {
  low: { label: 'Low', tone: 'neutral' },
  medium: { label: 'Medium', tone: 'info' },
  high: { label: 'High', tone: 'warning' },
  urgent: { label: 'Urgent', tone: 'danger' },
};

export const LEAVE_TYPE: Record<LeaveType, string> = {
  home_visit: 'Home visit',
  personal: 'Personal',
  medical: 'Medical',
  emergency: 'Emergency',
  other: 'Other',
};

export const LEAVE_STATUS: Record<LeaveStatus, { label: string; tone: Tone }> = {
  pending: { label: 'Pending', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  clarification: { label: 'Clarification needed', tone: 'info' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
};

export const MEALS: MealKey[] = ['breakfast', 'lunch', 'snacks', 'dinner'];
export const MEAL_LABEL: Record<MealKey, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snacks: 'Snacks',
  dinner: 'Dinner',
};

export const DAYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const DAY_LABEL: Record<DayKey, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

export function dayKeyOf(date: Date): DayKey {
  return (['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as DayKey[])[date.getDay()];
}

export const FOOD_PREF: Record<FoodPreference, string> = {
  veg: 'Vegetarian',
  non_veg: 'Non-vegetarian',
  jain: 'Jain',
  other: 'Other',
};

export const NOTICE_PRIORITY: Record<NoticePriority, { label: string; tone: Tone }> = {
  normal: { label: 'Normal', tone: 'neutral' },
  important: { label: 'Important', tone: 'warning' },
  urgent: { label: 'Urgent', tone: 'danger' },
};

export const NOTICE_AUDIENCE: Record<NoticeAudience, string> = {
  all: 'Everyone',
  students: 'All students',
  staff: 'Staff only',
  boys: 'Boys hostel',
  girls: 'Girls hostel',
};

export const PAYMENT_TYPE: Record<PaymentType, string> = {
  hostel: 'Hostel fee',
  mess: 'Mess fee',
  other: 'Other fee',
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: Tone }> = {
  paid: { label: 'Paid', tone: 'success' },
  partial: { label: 'Partially paid', tone: 'info' },
  pending: { label: 'Pending', tone: 'warning' },
  overdue: { label: 'Overdue', tone: 'danger' },
};

export const MAINTENANCE_STATUS: Record<MaintenanceStatus, { label: string; tone: Tone }> = {
  pending: { label: 'Pending', tone: 'neutral' },
  assigned: { label: 'Assigned', tone: 'info' },
  in_progress: { label: 'In progress', tone: 'warning' },
  completed: { label: 'Completed', tone: 'success' },
};

export const DOCUMENT_TYPE: Record<DocumentType, string> = {
  agreement: 'Hostel agreement',
  id_proof: 'ID proof',
  medical: 'Medical document',
  leave: 'Leave document',
  photo: 'Photograph',
  other: 'Other',
};
