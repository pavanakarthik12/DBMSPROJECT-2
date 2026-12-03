// Mock notices data
export interface Notice {
  id: string;
  title: string;
  content: string;
  priority: 'normal' | 'important' | 'urgent';
  date: string;
  audience: 'all' | 'students' | 'admins';
}

export const mockNotices: Notice[] = [
  {
    id: '1',
    title: 'Gate Timing Change',
    content: 'Gate closing time extended to 10:00 PM for this week due to exam season.',
    priority: 'important',
    date: '2026-12-03',
    audience: 'students',
  },
  {
    id: '2',
    title: 'Hostel Day Celebration',
    content: 'Hostel Day will be celebrated on December 10th. All students are requested to participate.',
    priority: 'normal',
    date: '2026-12-02',
    audience: 'all',
  },
  {
    id: '3',
    title: 'Water Supply Maintenance',
    content: 'Water supply will be temporarily suspended tomorrow from 10 AM to 2 PM for maintenance work.',
    priority: 'urgent',
    date: '2026-12-03',
    audience: 'all',
  },
];

export const getNotices = (): Notice[] => mockNotices.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export const getLatestNotices = (count: number = 3): Notice[] => {
  return getNotices().slice(0, count);
};
