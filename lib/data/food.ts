// Mock food/mess data
export interface MealSchedule {
  id: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'snacks' | 'dinner';
  items: string[];
  time: string;
}

export const mockMealSchedules: MealSchedule[] = [
  {
    id: '1',
    date: '2026-12-03',
    mealType: 'breakfast',
    items: ['Idli', 'Sambar', 'Coconut Chutney', 'Tea/Coffee'],
    time: '07:00 AM - 09:00 AM',
  },
  {
    id: '2',
    date: '2026-12-03',
    mealType: 'lunch',
    items: ['Rice', 'Dal', 'Sambar', 'Vegetable Curry', 'Rasam', 'Curd', 'Pickle'],
    time: '01:00 PM - 03:00 PM',
  },
  {
    id: '3',
    date: '2026-12-03',
    mealType: 'snacks',
    items: ['Vada', 'Tea/Coffee'],
    time: '04:30 PM - 05:30 PM',
  },
  {
    id: '4',
    date: '2026-12-03',
    mealType: 'dinner',
    items: ['Chapati', 'Rice', 'Dal', 'Paneer Butter Masala', 'Vegetable Fry'],
    time: '07:30 PM - 09:30 PM',
  },
];

export const getTodayMeals = (): MealSchedule[] => {
  const today = new Date().toISOString().split('T')[0];
  return mockMealSchedules.filter(m => m.date === today || m.date === '2026-12-03');
};

export const getNextMeal = (): MealSchedule | null => {
  const meals = getTodayMeals();
  const now = new Date();
  const currentHour = now.getHours();
  
  if (currentHour < 9) return meals.find(m => m.mealType === 'breakfast') || null;
  if (currentHour < 15) return meals.find(m => m.mealType === 'lunch') || null;
  if (currentHour < 17) return meals.find(m => m.mealType === 'snacks') || null;
  if (currentHour < 21) return meals.find(m => m.mealType === 'dinner') || null;
  
  return null;
};
