// Mock hostel data
export interface Hostel {
  id: string;
  name: string;
  code: string;
  type: 'boys' | 'girls';
  totalCapacity: number;
  currentOccupancy: number;
  blocks: Block[];
}

export interface Block {
  id: string;
  hostelId: string;
  name: string;
  code: string;
  floors: number;
  totalRooms: number;
  occupiedRooms: number;
}

export interface Room {
  id: string;
  blockId: string;
  roomNumber: string;
  floor: number;
  capacity: number;
  currentOccupancy: number;
  status: 'available' | 'partially_occupied' | 'full' | 'maintenance';
  beds: Bed[];
}

export interface Bed {
  id: string;
  roomId: string;
  bedNumber: string;
  status: 'available' | 'occupied' | 'maintenance';
  studentId?: string;
}

export const mockHostels: Hostel[] = [
  {
    id: 'bha',
    name: "Boys Hostel A",
    code: 'BHA',
    type: 'boys',
    totalCapacity: 400,
    currentOccupancy: 368,
    blocks: [
      {
        id: 'block-a',
        hostelId: 'bha',
        name: 'Block A',
        code: 'A',
        floors: 4,
        totalRooms: 50,
        occupiedRooms: 46,
      },
      {
        id: 'block-b',
        hostelId: 'bha',
        name: 'Block B',
        code: 'B',
        floors: 4,
        totalRooms: 50,
        occupiedRooms: 48,
      },
      {
        id: 'block-c',
        hostelId: 'bha',
        name: 'Block C',
        code: 'C',
        floors: 4,
        totalRooms: 50,
        occupiedRooms: 44,
      },
    ],
  },
  {
    id: 'gha',
    name: "Girls Hostel A",
    code: 'GHA',
    type: 'girls',
    totalCapacity: 300,
    currentOccupancy: 276,
    blocks: [
      {
        id: 'block-a-girls',
        hostelId: 'gha',
        name: 'Block A',
        code: 'A',
        floors: 3,
        totalRooms: 40,
        occupiedRooms: 37,
      },
      {
        id: 'block-b-girls',
        hostelId: 'gha',
        name: 'Block B',
        code: 'B',
        floors: 3,
        totalRooms: 35,
        occupiedRooms: 32,
      },
    ],
  },
];

export const mockRooms: Room[] = [
  {
    id: 'room-203',
    blockId: 'block-a',
    roomNumber: '203',
    floor: 2,
    capacity: 4,
    currentOccupancy: 3,
    status: 'partially_occupied',
    beds: [
      { id: 'bed-1', roomId: 'room-203', bedNumber: '1', status: 'occupied', studentId: '1' },
      { id: 'bed-2', roomId: 'room-203', bedNumber: '2', status: 'occupied', studentId: '2' },
      { id: 'bed-3', roomId: 'room-203', bedNumber: '3', status: 'occupied', studentId: '3' },
      { id: 'bed-4', roomId: 'room-203', bedNumber: '4', status: 'available' },
    ],
  },
];

export const getHostels = (): Hostel[] => mockHostels;

export const getHostelById = (id: string): Hostel | undefined => {
  return mockHostels.find(h => h.id === id);
};

export const getRoomById = (id: string): Room | undefined => {
  return mockRooms.find(r => r.id === id);
};

export const calculateOccupancyPercentage = (hostel: Hostel): number => {
  return Math.round((hostel.currentOccupancy / hostel.totalCapacity) * 100);
};
