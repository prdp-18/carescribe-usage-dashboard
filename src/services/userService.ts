import { User } from '@/types/BillingTypes';

const STORAGE_KEY = 'carescribe_users';

// Initialize with default users
const DEFAULT_USERS: User[] = [
  {
    email: 'senthil@gunam.com',
    password: 'gunam123', // In production, this should be hashed
    organizationId: '8',
    organizationName: 'Gunam',
    createdAt: new Date().toISOString(),
  },
  {
    email: 'ayostra@appola.com',
    password: 'appola123', // In production, this should be hashed
    organizationId: '9',
    organizationName: 'Appola',
    createdAt: new Date().toISOString(),
  },
];

// Get all users from localStorage
export function getAllUsers(): User[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    // Initialize with default users if no users exist
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  } catch (error) {
    console.error('Error reading users from localStorage:', error);
    return DEFAULT_USERS;
  }
}

// Save users to localStorage
function saveUsers(users: User[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Error saving users to localStorage:', error);
  }
}

// Get user by email
export function getUserByEmail(email: string): User | null {
  const users = getAllUsers();
  return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

// Create a new user
export function createUser(user: Omit<User, 'createdAt'>): User {
  const users = getAllUsers();
  
  // Check if user already exists
  if (getUserByEmail(user.email)) {
    throw new Error('User with this email already exists');
  }
  
  const newUser: User = {
    ...user,
    createdAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  saveUsers(users);
  return newUser;
}

// Verify user credentials
export function verifyUser(email: string, password: string): User | null {
  const user = getUserByEmail(email);
  if (user && user.password === password) {
    return user;
  }
  return null;
}

// Update user password
export function updateUserPassword(email: string, newPassword: string): void {
  const users = getAllUsers();
  const userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }
  
  users[userIndex].password = newPassword;
  saveUsers(users);
}

// Delete user
export function deleteUser(email: string): void {
  const users = getAllUsers();
  const filteredUsers = users.filter(u => u.email.toLowerCase() !== email.toLowerCase());
  saveUsers(filteredUsers);
}



