import type { WeeklyMenu } from '../types';

/** Default weekly mess menu — a typical Telangana/Andhra hostel rotation. */
export const DEFAULT_MENU: WeeklyMenu = {
  mon: {
    breakfast: { items: ['Idli', 'Vada', 'Sambar', 'Coconut chutney', 'Tea / Coffee'] },
    lunch: { items: ['Rice', 'Toor dal', 'Beans poriyal', 'Sambar', 'Curd', 'Mango pickle'] },
    snacks: { items: ['Tea', 'Onion samosa'] },
    dinner: { items: ['Chapati', 'Rice', 'Dal tadka', 'Paneer butter masala', 'Rasam', 'Curd'] },
  },
  tue: {
    breakfast: { items: ['Upma', 'Pesarattu', 'Ginger chutney', 'Tea / Coffee'] },
    lunch: { items: ['Rice', 'Tomato pappu', 'Bendakaya fry', 'Rasam', 'Curd', 'Gongura pickle'] },
    snacks: { items: ['Tea', 'Marie biscuits', 'Boiled peanuts'] },
    dinner: { items: ['Chapati', 'Rice', 'Mixed veg curry', 'Egg masala / Aloo kurma', 'Sambar', 'Buttermilk'] },
  },
  wed: {
    breakfast: { items: ['Poori', 'Aloo bhaji', 'Tea / Coffee', 'Banana'] },
    lunch: { items: ['Rice', 'Palak dal', 'Cabbage fry', 'Sambar', 'Curd', 'Papad'] },
    snacks: { items: ['Coffee', 'Mirchi bajji'] },
    dinner: { items: ['Chapati', 'Veg biryani', 'Mirchi ka salan', 'Raita', 'Gulab jamun'], special: 'Mid-week special' },
  },
  thu: {
    breakfast: { items: ['Masala dosa', 'Sambar', 'Peanut chutney', 'Tea / Coffee'] },
    lunch: { items: ['Rice', 'Moong dal', 'Dondakaya fry', 'Rasam', 'Curd', 'Lemon pickle'] },
    snacks: { items: ['Tea', 'Veg puff'] },
    dinner: { items: ['Chapati', 'Rice', 'Chana masala', 'Dal fry', 'Rasam', 'Curd'] },
  },
  fri: {
    breakfast: { items: ['Idli', 'Mysore bonda', 'Sambar', 'Tomato chutney', 'Tea / Coffee'] },
    lunch: { items: ['Rice', 'Dal makhani', 'Aloo fry', 'Sambar', 'Curd', 'Mango pickle'] },
    snacks: { items: ['Tea', 'Bread pakoda'] },
    dinner: { items: ['Chapati', 'Rice', 'Chicken curry / Paneer kadai', 'Dal', 'Rasam', 'Curd'] },
  },
  sat: {
    breakfast: { items: ['Semiya upma', 'Vada', 'Coconut chutney', 'Tea / Coffee'] },
    lunch: { items: ['Rice', 'Sambar', 'Brinjal curry', 'Rasam', 'Curd', 'Papad'] },
    snacks: { items: ['Tea', 'Biscuits', 'Sweet corn'] },
    dinner: { items: ['Chapati', 'Jeera rice', 'Rajma', 'Mixed veg', 'Curd'] },
  },
  sun: {
    breakfast: { items: ['Aloo paratha', 'Curd', 'Pickle', 'Tea / Coffee'] },
    lunch: {
      items: ['Chicken biryani / Veg biryani', 'Mirchi ka salan', 'Raita', 'Double ka meetha'],
      special: 'Sunday special',
    },
    snacks: { items: ['Tea', 'Samosa'] },
    dinner: { items: ['Chapati', 'Rice', 'Dal', 'Aloo gobi', 'Rasam', 'Curd'] },
  },
};
