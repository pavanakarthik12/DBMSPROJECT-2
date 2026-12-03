// Database type definitions
export type UserRole = 'student' | 'admin' | 'warden' | 'assistant_warden' | 'mess_manager' | 'maintenance_manager' | 'accountant';
export type UserStatus = 'active' | 'inactive' | 'suspended';
export type Gender = 'male' | 'female' | 'other';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type FoodPreference = 'vegetarian' | 'non_vegetarian' | 'jain' | 'vegan';
export type HostelStatus = 'allocated' | 'not_allocated' | 'vacated' | 'suspended';
export type RoomStatus = 'available' | 'partially_occupied' | 'full' | 'maintenance' | 'reserved' | 'inactive';
export type BedStatus = 'available' | 'occupied' | 'maintenance' | 'reserved';
export type AllocationStatus = 'active' | 'transferred' | 'vacated' | 'cancelled';
export type MealType = 'breakfast' | 'lunch' | 'snacks' | 'dinner';
export type LeaveType = 'home_visit' | 'personal' | 'medical' | 'emergency' | 'other';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled' | 'completed';
export type ComplaintCategory = 'electrical' | 'plumbing' | 'cleaning' | 'food' | 'internet' | 'room' | 'furniture' | 'laundry' | 'security' | 'other';
export type ComplaintPriority = 'low' | 'medium' | 'high' | 'urgent';
export type ComplaintStatus = 'submitted' | 'reviewed' | 'assigned' | 'in_progress' | 'resolved' | 'closed' | 'reopened';
export type PaymentType = 'hostel_fee' | 'mess_fee' | 'maintenance_fee' | 'security_deposit' | 'other';
export type PaymentStatus = 'pending' | 'paid' | 'partial' | 'overdue' | 'waived';
export type NoticePriority = 'normal' | 'important' | 'urgent' | 'emergency';
export type NoticeAudience = 'all' | 'students' | 'admins' | 'specific_hostel' | 'specific_block';
export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

export interface Student {
  id: string;
  user_id: string;
  student_id: string;
  roll_number: string | null;
  full_name: string;
  profile_photo_url: string | null;
  gender: Gender;
  date_of_birth: string;
  blood_group: BloodGroup | null;
  email: string;
  phone: string;
  alternate_phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  college: string;
  campus: string | null;
  department: string;
  branch: string;
  course: string;
  year: number;
  semester: number;
  section: string | null;
  admission_year: number;
  parent_name: string;
  parent_relationship: string;
  parent_phone: string;
  parent_alternate_phone: string | null;
  parent_email: string | null;
  parent_address: string | null;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  emergency_contact_relationship: string | null;
  hostel_status: HostelStatus;
  food_preference: FoodPreference;
  profile_completed: boolean;
  profile_completion_percentage: number;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Hostel {
  id: string;
  name: string;
  code: string;
  type: 'boys' | 'girls' | 'mixed';
  total_capacity: number;
  description: string | null;
  facilities: string[] | null;
  warden_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Room {
  id: string;
  floor_id: string;
  room_number: string;
  name: string | null;
  capacity: number;
  current_occupancy: number;
  status: RoomStatus;
  facilities: string[] | null;
  area_sqft: number | null;
  maintenance_notes: string | null;
  maintenance_until: string | null;
  created_at: string;
  updated_at: string;
}

export interface RoomAllocation {
  id: string;
  student_id: string;
  room_id: string;
  bed_id: string;
  allocation_date: string;
  expected_end_date: string | null;
  actual_end_date: string | null;
  status: AllocationStatus;
  reason: string | null;
  allocated_by: string | null;
  vacated_by: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeaveRequest {
  id: string;
  student_id: string;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  departure_time: string | null;
  expected_return_time: string | null;
  destination: string;
  reason: string;
  emergency_contact_during_leave: string | null;
  supporting_document_url: string | null;
  status: LeaveStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface Complaint {
  id: string;
  complaint_number: string;
  student_id: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  subject: string;
  description: string;
  location: string | null;
  room_id: string | null;
  attachment_urls: string[] | null;
  status: ComplaintStatus;
  assigned_to: string | null;
  resolution_notes: string | null;
  resolved_at: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  priority: NoticePriority;
  audience: NoticeAudience;
  target_hostel_id: string | null;
  target_block_id: string | null;
  attachment_urls: string[] | null;
  is_published: boolean;
  published_at: string | null;
  expires_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  link: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  student_id: string;
  payment_type: PaymentType;
  amount: number;
  paid_amount: number;
  outstanding_amount: number | null;
  due_date: string | null;
  payment_date: string | null;
  status: PaymentStatus;
  transaction_id: string | null;
  payment_method: string | null;
  receipt_url: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface MealSchedule {
  id: string;
  date: string;
  meal_type: MealType;
  items: any;
  serving_time: string;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface FoodFeedback {
  id: string;
  student_id: string;
  meal_schedule_id: string;
  date: string;
  meal_type: MealType;
  taste_rating: number;
  quality_rating: number;
  quantity_rating: number;
  hygiene_rating: number;
  overall_rating: number;
  comments: string | null;
  issues: string[] | null;
  created_at: string;
}

export interface GateTiming {
  id: string;
  date: string;
  opening_time: string;
  closing_time: string;
  is_special: boolean;
  special_reason: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}
