import type { Bed, Block, Floor, Hostel, Room, RoomStatusOverride, Staff } from '../types';

export const HOSTELS: Hostel[] = [
  {
    id: 'h_boys',
    name: 'VJIT Boys Hostel',
    code: 'BH',
    type: 'boys',
    description: 'Three residential blocks beside the main academic block, with a shared mess, reading room and indoor games room.',
    wardenId: 'st_warden_boys',
    active: true,
  },
  {
    id: 'h_girls',
    name: 'VJIT Girls Hostel',
    code: 'GH',
    type: 'girls',
    description: 'A secure single-block residence with its own mess hall, biometric entry and a resident lady warden.',
    wardenId: 'st_warden_girls',
    active: true,
  },
];

interface BlockPlan {
  code: string;
  hostelId: string;
  floors: { number: number; rooms: number }[];
}

const BLOCK_PLANS: BlockPlan[] = [
  { code: 'A', hostelId: 'h_boys', floors: [{ number: 1, rooms: 8 }, { number: 2, rooms: 6 }, { number: 3, rooms: 6 }] },
  { code: 'B', hostelId: 'h_boys', floors: [{ number: 1, rooms: 6 }, { number: 2, rooms: 6 }, { number: 3, rooms: 6 }] },
  { code: 'C', hostelId: 'h_boys', floors: [{ number: 1, rooms: 6 }, { number: 2, rooms: 6 }, { number: 3, rooms: 6 }] },
  { code: 'G', hostelId: 'h_girls', floors: [{ number: 1, rooms: 6 }, { number: 2, rooms: 6 }] },
];

const CAPACITY_PATTERN = [3, 4, 3, 2, 4, 3, 3, 4];
const FIXED_CAPACITY: Record<string, number> = { 'B-203': 4, 'A-108': 3, 'C-304': 3 };
const OVERRIDES: Record<string, RoomStatusOverride> = {
  'A-305': 'maintenance',
  'B-306': 'maintenance',
  'C-106': 'maintenance',
  'C-101': 'reserved',
  'G-206': 'inactive',
};
const NOTES: Record<string, string> = {
  'A-305': 'Seepage repair and repainting in progress.',
  'B-306': 'Bathroom tiles being replaced.',
  'C-106': 'Electrical rewiring scheduled.',
  'C-101': 'Held for visiting faculty and exam invigilators.',
  'G-206': 'Converted to a storage room this semester.',
};

export function buildCampus() {
  const blocks: Block[] = [];
  const floors: Floor[] = [];
  const rooms: Room[] = [];
  const beds: Bed[] = [];

  for (const plan of BLOCK_PLANS) {
    const blockId = `blk_${plan.code}`;
    blocks.push({ id: blockId, hostelId: plan.hostelId, name: `Block ${plan.code}`, code: plan.code });
    for (const f of plan.floors) {
      const floorId = `flr_${plan.code}${f.number}`;
      floors.push({ id: floorId, blockId, number: f.number, label: ['Ground', 'First', 'Second', 'Third'][f.number] ?? `Floor ${f.number}` });
      for (let r = 1; r <= f.rooms; r++) {
        const number = `${plan.code}-${f.number}${String(r).padStart(2, '0')}`;
        const roomId = `room_${number}`;
        const capacity = FIXED_CAPACITY[number] ?? CAPACITY_PATTERN[(r + f.number + plan.code.charCodeAt(0)) % CAPACITY_PATTERN.length];
        const amenities = ['Study tables', 'Wardrobes', 'Ceiling fans', 'Wi-Fi'];
        if (capacity <= 3) amenities.unshift('Attached washroom');
        if (r === 1 || r === f.rooms) amenities.push('Balcony');
        if (f.number === 3) amenities.push('Solar geyser');
        rooms.push({
          id: roomId,
          hostelId: plan.hostelId,
          blockId,
          floorId,
          number,
          capacity,
          statusOverride: OVERRIDES[number] ?? null,
          amenities,
          notes: NOTES[number] ?? '',
        });
        for (let b = 1; b <= capacity; b++) {
          const label = String(b).padStart(2, '0');
          beds.push({ id: `bed_${number}_${label}`, roomId, label });
        }
      }
    }
  }
  return { blocks, floors, rooms, beds };
}

export function buildStaff(joined: (daysAgo: number) => string): Staff[] {
  const s = (
    id: string,
    name: string,
    role: Staff['role'],
    phone: string,
    hostelId: string | null,
    shift: Staff['shift'],
    days: number,
  ): Staff => ({
    id,
    name,
    role,
    phone,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '')}@demo.vjit.local`,
    hostelId,
    shift,
    status: 'active',
    joinedAt: joined(days),
  });
  return [
    s('st_admin', 'Suresh Babu', 'admin', '+91 98480 21001', null, 'General', 2100),
    s('st_warden_boys', 'Dr. K. Srinivas Rao', 'warden', '+91 98480 21002', 'h_boys', 'General', 1800),
    s('st_warden_girls', 'Dr. P. Lakshmi Devi', 'warden', '+91 98480 21003', 'h_girls', 'General', 1500),
    s('st_asst_warden', 'M. Ravi Shankar', 'assistant_warden', '+91 98480 21004', 'h_boys', 'Night', 900),
    s('st_asst_warden_g', 'B. Swapna', 'assistant_warden', '+91 98480 21005', 'h_girls', 'Night', 640),
    s('st_mess', 'Ramesh Goud', 'mess_manager', '+91 98480 21006', null, 'General', 1200),
    s('st_maint', 'Venkatesh Naidu', 'maintenance_manager', '+91 98480 21007', null, 'General', 1350),
    s('st_accounts', 'S. Padmavathi', 'accountant', '+91 98480 21008', null, 'General', 1600),
    s('st_elec_1', 'Mallikarjun', 'electrician', '+91 98480 21009', 'h_boys', 'Day', 700),
    s('st_elec_2', 'Yadaiah', 'electrician', '+91 98480 21010', 'h_girls', 'Day', 420),
    s('st_plumb_1', 'Narsimha', 'plumber', '+91 98480 21011', 'h_boys', 'Day', 980),
    s('st_plumb_2', 'Shankar', 'plumber', '+91 98480 21012', null, 'Day', 300),
    s('st_sec_1', 'Bhimaiah', 'security', '+91 98480 21013', 'h_boys', 'Day', 1100),
    s('st_sec_2', 'Anjaiah', 'security', '+91 98480 21014', 'h_boys', 'Night', 860),
    s('st_sec_3', 'Kavitha', 'security', '+91 98480 21015', 'h_girls', 'Day', 510),
    s('st_sec_4', 'Saidulu', 'security', '+91 98480 21016', 'h_girls', 'Night', 450),
    s('st_clean_1', 'Lakshmamma', 'cleaning', '+91 98480 21017', 'h_boys', 'Day', 1300),
    s('st_clean_2', 'Ramulu', 'cleaning', '+91 98480 21018', 'h_boys', 'Day', 760),
    s('st_clean_3', 'Pochamma', 'cleaning', '+91 98480 21019', 'h_girls', 'Day', 690),
    s('st_clean_4', 'Balraj', 'cleaning', '+91 98480 21020', 'h_boys', 'Day', 240),
    s('st_it', 'Kiran Kumar (Network)', 'admin', '+91 98480 21021', null, 'General', 380),
  ];
}
