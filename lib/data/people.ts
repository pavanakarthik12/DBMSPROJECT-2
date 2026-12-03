/** Fictional, realistic name pools for the demo dataset. */

export const FEATURED_BOYS: [string, string][] = [
  ['Raj', 'Kumar'],
  ['Prem', 'Kumar'],
  ['Sai', 'Kiran'],
  ['Arjun', 'Reddy'],
  ['Rohit', 'Sharma'],
  ['Karthik', 'Varma'],
  ['Aditya', 'Rao'],
  ['Naveen', 'Kumar'],
  ['Harsha', 'Vardhan'],
  ['Vamsi', 'Krishna'],
  ['Rahul', 'Teja'],
  ['Akhil', 'Reddy'],
  ['Sandeep', 'Kumar'],
  ['Manish', 'Verma'],
  ['Praneeth', 'Rao'],
  ['Abhinav', 'Kumar'],
  ['Nikhil', 'Reddy'],
  ['Varun', 'Teja'],
  ['Vishal', 'Kumar'],
  ['Surya', 'Prakash'],
];

export const BOY_FIRST = [
  'Srikanth', 'Teja', 'Ganesh', 'Mahesh', 'Bharath', 'Charan', 'Dinesh', 'Eshwar', 'Gopi', 'Hemanth',
  'Jagadeesh', 'Kalyan', 'Lokesh', 'Mohan', 'Nagarjuna', 'Pavan', 'Rakesh', 'Sravan', 'Tarun', 'Uday',
  'Vinay', 'Yashwanth', 'Ajay', 'Bhanu', 'Chaitanya', 'Deepak', 'Gautham', 'Hari', 'Jayanth', 'Krishna',
  'Laxman', 'Manoj', 'Nithin', 'Pradeep', 'Ravi', 'Shiva', 'Sumanth', 'Tharun', 'Vikram', 'Yogesh',
  'Anirudh', 'Bhargav', 'Dheeraj', 'Kiran', 'Rajesh', 'Sathvik', 'Sai Charan', 'Venkatesh', 'Anil', 'Siddharth',
];

export const GIRL_FIRST = [
  'Sravani', 'Divya', 'Keerthana', 'Harika', 'Sindhu', 'Pooja', 'Meghana', 'Ananya', 'Bhavana', 'Deepika',
  'Lavanya', 'Mounika', 'Nandini', 'Pranavi', 'Ramya', 'Sahithi', 'Tejaswini', 'Varshitha', 'Akshaya', 'Manasa',
  'Sneha', 'Swathi', 'Navya', 'Kavya', 'Likhitha', 'Sanjana', 'Shreya', 'Vaishnavi', 'Anusha', 'Spandana',
];

export const LAST_NAMES = [
  'Reddy', 'Kumar', 'Rao', 'Sharma', 'Varma', 'Naidu', 'Goud', 'Chowdary', 'Yadav', 'Patel',
  'Verma', 'Gupta', 'Raju', 'Prasad', 'Babu', 'Murthy', 'Shetty', 'Achary', 'Nayak', 'Chary',
];

export const PARENT_MALE = [
  'Srinivas', 'Venkateswara', 'Ramesh', 'Suresh', 'Narasimha', 'Prabhakar', 'Satyanarayana', 'Mallesh', 'Ravinder', 'Krishna Murthy',
  'Rajeshwar', 'Chandrasekhar', 'Nageswara', 'Bhaskar', 'Yadagiri', 'Anjaneyulu',
];

export const PARENT_FEMALE = ['Lakshmi', 'Padma', 'Saraswathi', 'Vijaya', 'Sunitha', 'Radha', 'Kalpana', 'Aruna', 'Swarupa', 'Jyothi'];

export const CITIES: [string, string][] = [
  ['Warangal', 'Telangana'],
  ['Karimnagar', 'Telangana'],
  ['Nizamabad', 'Telangana'],
  ['Khammam', 'Telangana'],
  ['Nalgonda', 'Telangana'],
  ['Adilabad', 'Telangana'],
  ['Mahabubnagar', 'Telangana'],
  ['Siddipet', 'Telangana'],
  ['Suryapet', 'Telangana'],
  ['Mancherial', 'Telangana'],
  ['Vijayawada', 'Andhra Pradesh'],
  ['Guntur', 'Andhra Pradesh'],
  ['Nellore', 'Andhra Pradesh'],
  ['Kurnool', 'Andhra Pradesh'],
  ['Tirupati', 'Andhra Pradesh'],
  ['Visakhapatnam', 'Andhra Pradesh'],
  ['Rajahmundry', 'Andhra Pradesh'],
  ['Kakinada', 'Andhra Pradesh'],
  ['Ongole', 'Andhra Pradesh'],
  ['Bidar', 'Karnataka'],
];

export const STREETS = [
  'Gandhi Nagar', 'Ramnagar Colony', 'Subhash Road', 'Srinivasa Colony', 'Teachers Colony', 'Ashok Nagar',
  'Brindavan Colony', 'Vidya Nagar', 'Kranthi Nagar', 'Housing Board Colony', 'Saraswathi Nagar', 'Bank Colony',
];

export const DEPARTMENTS = [
  { code: 'IT', name: 'Information Technology', jntu: '12' },
  { code: 'CSE', name: 'Computer Science & Engineering', jntu: '05' },
  { code: 'ECE', name: 'Electronics & Communication Engineering', jntu: '04' },
  { code: 'EEE', name: 'Electrical & Electronics Engineering', jntu: '02' },
  { code: 'MECH', name: 'Mechanical Engineering', jntu: '03' },
  { code: 'CIVIL', name: 'Civil Engineering', jntu: '01' },
  { code: 'CSM', name: 'CSE (AI & Machine Learning)', jntu: '66' },
  { code: 'CSD', name: 'CSE (Data Science)', jntu: '67' },
] as const;

export type DepartmentCode = (typeof DEPARTMENTS)[number]['code'];
