-- VJIT Hostel Management System Database Schema
-- Production-ready PostgreSQL schema for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USER ROLES AND AUTHENTICATION
-- ============================================

CREATE TYPE user_role AS ENUM ('student', 'admin', 'warden', 'assistant_warden', 'mess_manager', 'maintenance_manager', 'accountant');
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');

-- ============================================
-- SYSTEM CONFIGURATION
-- ============================================

CREATE TABLE system_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  college_name TEXT NOT NULL DEFAULT 'Vidya Jyothi Institute of Technology',
  hostel_name TEXT NOT NULL DEFAULT 'VJIT Hostel',
  support_email TEXT,
  support_phone TEXT,
  emergency_contact TEXT,
  warden_name TEXT,
  warden_phone TEXT,
  warden_email TEXT,
  security_phone TEXT,
  medical_support_phone TEXT,
  maintenance_emergency_phone TEXT,
  academic_year TEXT,
  current_semester TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- USER MANAGEMENT
-- ============================================

CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  status user_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  designation TEXT,
  department TEXT,
  permissions JSONB DEFAULT '{}',
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- HOSTEL STRUCTURE
-- ============================================

CREATE TYPE hostel_type AS ENUM ('boys', 'girls', 'mixed');
CREATE TYPE room_status AS ENUM ('available', 'partially_occupied', 'full', 'maintenance', 'reserved', 'inactive');
CREATE TYPE bed_status AS ENUM ('available', 'occupied', 'maintenance', 'reserved');

CREATE TABLE hostels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  type hostel_type NOT NULL,
  total_capacity INTEGER NOT NULL DEFAULT 0,
  description TEXT,
  facilities TEXT[],
  warden_id UUID REFERENCES admins(id),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hostel_id UUID REFERENCES hostels(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  floor_count INTEGER NOT NULL DEFAULT 1,
  total_capacity INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(hostel_id, code)
);

CREATE TABLE floors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  block_id UUID REFERENCES blocks(id) ON DELETE CASCADE,
  floor_number INTEGER NOT NULL,
  name TEXT,
  total_capacity INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(block_id, floor_number)
);

CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  floor_id UUID REFERENCES floors(id) ON DELETE CASCADE,
  room_number TEXT NOT NULL,
  name TEXT,
  capacity INTEGER NOT NULL DEFAULT 1,
  current_occupancy INTEGER NOT NULL DEFAULT 0,
  status room_status NOT NULL DEFAULT 'available',
  facilities TEXT[],
  area_sqft NUMERIC,
  maintenance_notes TEXT,
  maintenance_until DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE beds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  bed_number TEXT NOT NULL,
  status bed_status NOT NULL DEFAULT 'available',
  maintenance_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(room_id, bed_number)
);

-- ============================================
-- STUDENT MANAGEMENT
-- ============================================

CREATE TYPE gender AS ENUM ('male', 'female', 'other');
CREATE TYPE blood_group AS ENUM ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-');
CREATE TYPE food_preference AS ENUM ('vegetarian', 'non_vegetarian', 'jain', 'vegan');
CREATE TYPE hostel_status AS ENUM ('allocated', 'not_allocated', 'vacated', 'suspended');

CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  student_id TEXT UNIQUE NOT NULL,
  roll_number TEXT UNIQUE,
  
  -- Personal Information
  full_name TEXT NOT NULL,
  profile_photo_url TEXT,
  gender gender NOT NULL,
  date_of_birth DATE NOT NULL,
  blood_group blood_group,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  alternate_phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  
  -- Academic Information
  college TEXT DEFAULT 'Vidya Jyothi Institute of Technology',
  campus TEXT,
  department TEXT NOT NULL,
  branch TEXT NOT NULL,
  course TEXT NOT NULL,
  year INTEGER NOT NULL,
  semester INTEGER NOT NULL,
  section TEXT,
  admission_year INTEGER NOT NULL,
  
  -- Parent/Guardian Information
  parent_name TEXT NOT NULL,
  parent_relationship TEXT DEFAULT 'Father',
  parent_phone TEXT NOT NULL,
  parent_alternate_phone TEXT,
  parent_email TEXT,
  parent_address TEXT,
  emergency_contact_name TEXT NOT NULL,
  emergency_contact_phone TEXT NOT NULL,
  emergency_contact_relationship TEXT,
  
  -- Hostel Information
  hostel_status hostel_status DEFAULT 'not_allocated',
  food_preference food_preference DEFAULT 'vegetarian',
  
  -- Profile Completion
  profile_completed BOOLEAN DEFAULT FALSE,
  profile_completion_percentage INTEGER DEFAULT 0,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ROOM ALLOCATION
-- ============================================

CREATE TYPE allocation_status AS ENUM ('active', 'transferred', 'vacated', 'cancelled');

CREATE TABLE room_allocations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  bed_id UUID REFERENCES beds(id) ON DELETE CASCADE,
  allocation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expected_end_date DATE,
  actual_end_date DATE,
  status allocation_status NOT NULL DEFAULT 'active',
  reason TEXT,
  allocated_by UUID REFERENCES users(id),
  vacated_by UUID REFERENCES users(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- FOOD MANAGEMENT
-- ============================================

CREATE TYPE meal_type AS ENUM ('breakfast', 'lunch', 'snacks', 'dinner');
CREATE TYPE day_of_week AS ENUM ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');

CREATE TABLE food_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category TEXT,
  is_vegetarian BOOLEAN DEFAULT TRUE,
  is_jain BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE meal_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE NOT NULL,
  meal_type meal_type NOT NULL,
  items JSONB NOT NULL, -- Array of food item IDs and details
  serving_time TIME NOT NULL,
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(date, meal_type)
);

CREATE TABLE food_feedback (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  meal_schedule_id UUID REFERENCES meal_schedules(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  meal_type meal_type NOT NULL,
  taste_rating INTEGER CHECK (taste_rating >= 1 AND taste_rating <= 5),
  quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
  quantity_rating INTEGER CHECK (quantity_rating >= 1 AND quantity_rating <= 5),
  hygiene_rating INTEGER CHECK (hygiene_rating >= 1 AND hygiene_rating <= 5),
  overall_rating INTEGER CHECK (overall_rating >= 1 AND overall_rating <= 5),
  comments TEXT,
  issues TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- GATE TIMINGS
-- ============================================

CREATE TABLE gate_timings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  opening_time TIME NOT NULL DEFAULT '06:00:00',
  closing_time TIME NOT NULL DEFAULT '21:30:00',
  is_special BOOLEAN DEFAULT FALSE,
  special_reason TEXT,
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- LEAVE MANAGEMENT
-- ============================================

CREATE TYPE leave_type AS ENUM ('home_visit', 'personal', 'medical', 'emergency', 'other');
CREATE TYPE leave_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled', 'completed');

CREATE TABLE leave_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  leave_type leave_type NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  departure_time TIME,
  expected_return_time TIME,
  destination TEXT NOT NULL,
  reason TEXT NOT NULL,
  emergency_contact_during_leave TEXT,
  supporting_document_url TEXT,
  status leave_status NOT NULL DEFAULT 'pending',
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  review_remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE leave_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  leave_request_id UUID REFERENCES leave_requests(id) ON DELETE CASCADE,
  previous_status leave_status,
  new_status leave_status NOT NULL,
  changed_by UUID REFERENCES users(id),
  remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- COMPLAINT MANAGEMENT
-- ============================================

CREATE TYPE complaint_category AS ENUM ('electrical', 'plumbing', 'cleaning', 'food', 'internet', 'room', 'furniture', 'laundry', 'security', 'other');
CREATE TYPE complaint_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE complaint_status AS ENUM ('submitted', 'reviewed', 'assigned', 'in_progress', 'resolved', 'closed', 'reopened');

CREATE TABLE staff (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT,
  phone TEXT,
  email TEXT,
  status user_status DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE complaints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_number TEXT UNIQUE NOT NULL,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  category complaint_category NOT NULL,
  priority complaint_priority DEFAULT 'medium',
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT,
  room_id UUID REFERENCES rooms(id),
  attachment_urls TEXT[],
  status complaint_status NOT NULL DEFAULT 'submitted',
  assigned_to UUID REFERENCES staff(id),
  resolution_notes TEXT,
  resolved_at TIMESTAMP WITH TIME ZONE,
  closed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE complaint_timeline (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id UUID REFERENCES complaints(id) ON DELETE CASCADE,
  previous_status complaint_status,
  new_status complaint_status NOT NULL,
  remarks TEXT,
  changed_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- MAINTENANCE MANAGEMENT
-- ============================================

CREATE TYPE maintenance_status AS ENUM ('scheduled', 'in_progress', 'completed', 'cancelled', 'overdue');

CREATE TABLE maintenance_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category complaint_category NOT NULL,
  priority complaint_priority DEFAULT 'medium',
  location TEXT NOT NULL,
  room_id UUID REFERENCES rooms(id),
  assigned_to UUID REFERENCES staff(id),
  scheduled_date DATE,
  due_date DATE,
  completed_date DATE,
  status maintenance_status NOT NULL DEFAULT 'scheduled',
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- PAYMENTS
-- ============================================

CREATE TYPE payment_type AS ENUM ('hostel_fee', 'mess_fee', 'maintenance_fee', 'security_deposit', 'other');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'partial', 'overdue', 'waived');

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  payment_type payment_type NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  paid_amount NUMERIC(10, 2) DEFAULT 0,
  outstanding_amount NUMERIC(10, 2),
  due_date DATE,
  payment_date DATE,
  status payment_status NOT NULL DEFAULT 'pending',
  transaction_id TEXT,
  payment_method TEXT,
  receipt_url TEXT,
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- NOTICES
-- ============================================

CREATE TYPE notice_priority AS ENUM ('normal', 'important', 'urgent', 'emergency');
CREATE TYPE notice_audience AS ENUM ('all', 'students', 'admins', 'specific_hostel', 'specific_block');

CREATE TABLE notices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority notice_priority DEFAULT 'normal',
  audience notice_audience DEFAULT 'all',
  target_hostel_id UUID REFERENCES hostels(id),
  target_block_id UUID REFERENCES blocks(id),
  attachment_urls TEXT[],
  is_published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TYPE notification_type AS ENUM ('info', 'success', 'warning', 'error');

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type notification_type DEFAULT 'info',
  link TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- DOCUMENTS
-- ============================================

CREATE TYPE document_type AS ENUM ('student_id', 'hostel_application', 'id_proof', 'medical', 'leave_support', 'payment_receipt', 'other');

CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  document_type document_type NOT NULL,
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ACTIVITY LOGS
-- ============================================

CREATE TYPE activity_action AS ENUM (
  'create', 'update', 'delete', 'allocate', 'vacate', 'transfer',
  'approve', 'reject', 'assign', 'resolve', 'publish', 'login', 'logout'
);

CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action activity_action NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  description TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- HOSTEL RULES & FAQ
-- ============================================

CREATE TABLE hostel_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_students_student_id ON students(student_id);
CREATE INDEX idx_students_hostel_status ON students(hostel_status);
CREATE INDEX idx_room_allocations_student ON room_allocations(student_id);
CREATE INDEX idx_room_allocations_room ON room_allocations(room_id);
CREATE INDEX idx_room_allocations_status ON room_allocations(status);
CREATE INDEX idx_complaints_student ON complaints(student_id);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_leave_requests_student ON leave_requests(student_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(status);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read);
CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_created ON activity_logs(created_at);

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE hostels ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE floors ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE beds ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE gate_timings ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Students can read their own data
CREATE POLICY "Students can view own profile" ON students
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Students can update own profile" ON students
  FOR UPDATE USING (user_id = auth.uid());

-- Students can view their allocations
CREATE POLICY "Students can view own allocations" ON room_allocations
  FOR SELECT USING (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );

-- Students can view their complaints
CREATE POLICY "Students can view own complaints" ON complaints
  FOR SELECT USING (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );

CREATE POLICY "Students can create complaints" ON complaints
  FOR INSERT WITH CHECK (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );

-- Students can view their leave requests
CREATE POLICY "Students can view own leave requests" ON leave_requests
  FOR SELECT USING (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );

CREATE POLICY "Students can create leave requests" ON leave_requests
  FOR INSERT WITH CHECK (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );

-- Students can view their notifications
CREATE POLICY "Users can view own notifications" ON notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE USING (user_id = auth.uid());

-- Admins can view and manage everything
CREATE POLICY "Admins have full access" ON students
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'warden', 'assistant_warden')
    )
  );

-- Public read access for certain tables
CREATE POLICY "Public read access to hostels" ON hostels FOR SELECT USING (is_active = true);
CREATE POLICY "Public read access to blocks" ON blocks FOR SELECT USING (is_active = true);
CREATE POLICY "Public read access to rooms" ON rooms FOR SELECT USING (true);
CREATE POLICY "Public read access to meal schedules" ON meal_schedules FOR SELECT USING (true);
CREATE POLICY "Public read access to gate timings" ON gate_timings FOR SELECT USING (true);
CREATE POLICY "Public read access to published notices" ON notices FOR SELECT USING (is_published = true);

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON rooms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate room occupancy
CREATE OR REPLACE FUNCTION calculate_room_occupancy()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE rooms
  SET current_occupancy = (
    SELECT COUNT(*)
    FROM room_allocations
    WHERE room_id = COALESCE(NEW.room_id, OLD.room_id)
    AND status = 'active'
  ),
  status = CASE
    WHEN (SELECT COUNT(*) FROM room_allocations WHERE room_id = COALESCE(NEW.room_id, OLD.room_id) AND status = 'active') = 0 THEN 'available'
    WHEN (SELECT COUNT(*) FROM room_allocations WHERE room_id = COALESCE(NEW.room_id, OLD.room_id) AND status = 'active') >= capacity THEN 'full'
    ELSE 'partially_occupied'
  END
  WHERE id = COALESCE(NEW.room_id, OLD.room_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_room_occupancy_on_allocation
AFTER INSERT OR UPDATE OR DELETE ON room_allocations
FOR EACH ROW EXECUTE FUNCTION calculate_room_occupancy();

-- Function to update bed status
CREATE OR REPLACE FUNCTION update_bed_status()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    IF NEW.status = 'active' THEN
      UPDATE beds SET status = 'occupied' WHERE id = NEW.bed_id;
    END IF;
  ELSIF TG_OP = 'DELETE' OR (TG_OP = 'UPDATE' AND NEW.status != 'active') THEN
    UPDATE beds SET status = 'available' WHERE id = COALESCE(NEW.bed_id, OLD.bed_id);
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_bed_status_on_allocation
AFTER INSERT OR UPDATE OR DELETE ON room_allocations
FOR EACH ROW EXECUTE FUNCTION update_bed_status();

-- Function to generate complaint number
CREATE OR REPLACE FUNCTION generate_complaint_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.complaint_number = 'COMP' || TO_CHAR(NOW(), 'YYYYMMDD') || LPAD(NEXTVAL('complaint_sequence')::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE complaint_sequence;

CREATE TRIGGER set_complaint_number
BEFORE INSERT ON complaints
FOR EACH ROW EXECUTE FUNCTION generate_complaint_number();

-- ============================================
-- VIEWS FOR ANALYTICS
-- ============================================

-- Hostel occupancy summary
CREATE OR REPLACE VIEW hostel_occupancy_summary AS
SELECT 
  h.id,
  h.name,
  h.code,
  COUNT(DISTINCT r.id) as total_rooms,
  SUM(r.capacity) as total_capacity,
  SUM(r.current_occupancy) as current_occupancy,
  SUM(r.capacity) - SUM(r.current_occupancy) as available_beds,
  ROUND((SUM(r.current_occupancy)::NUMERIC / NULLIF(SUM(r.capacity), 0) * 100), 2) as occupancy_percentage
FROM hostels h
LEFT JOIN blocks b ON b.hostel_id = h.id
LEFT JOIN floors f ON f.block_id = b.id
LEFT JOIN rooms r ON r.floor_id = f.id
WHERE h.is_active = true
GROUP BY h.id, h.name, h.code;

-- Complaint statistics
CREATE OR REPLACE VIEW complaint_statistics AS
SELECT
  category,
  COUNT(*) as total_complaints,
  COUNT(CASE WHEN status IN ('submitted', 'reviewed') THEN 1 END) as pending,
  COUNT(CASE WHEN status IN ('assigned', 'in_progress') THEN 1 END) as in_progress,
  COUNT(CASE WHEN status IN ('resolved', 'closed') THEN 1 END) as resolved,
  ROUND(AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600), 2) as avg_resolution_hours
FROM complaints
GROUP BY category;

-- ============================================
-- INSERT DEFAULT DATA
-- ============================================

-- Insert default system settings
INSERT INTO system_settings (college_name, hostel_name) VALUES
('Vidya Jyothi Institute of Technology', 'VJIT Hostel');

-- Insert default gate timings
INSERT INTO gate_timings (date, opening_time, closing_time) VALUES
(CURRENT_DATE, '06:00:00', '21:30:00');

-- ============================================
-- SAMPLE/DEMO DATA (for development only)
-- ============================================

-- Note: This should be commented out or removed in production
-- Demo hostels
INSERT INTO hostels (name, code, type, total_capacity, is_active) VALUES
('Boys Hostel A', 'BHA', 'boys', 400, true),
('Boys Hostel B', 'BHB', 'boys', 400, true),
('Girls Hostel A', 'GHA', 'girls', 300, true);

-- Demo blocks (for Boys Hostel A)
INSERT INTO blocks (hostel_id, name, code, floor_count, total_capacity, is_active)
SELECT id, 'Block A', 'A', 4, 100, true FROM hostels WHERE code = 'BHA'
UNION ALL
SELECT id, 'Block B', 'B', 4, 100, true FROM hostels WHERE code = 'BHA'
UNION ALL
SELECT id, 'Block C', 'C', 4, 100, true FROM hostels WHERE code = 'BHA';
