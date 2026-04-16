import { User } from '../types.js';

export const users: User[] = [];
let nextId = 1;

export const addUser = (user: Omit<User, 'id'>): User => {
  const newUser = { ...user, id: nextId++ };
  users.push(newUser);
  return newUser;
};

export const findByEmail = (email: string): User | undefined => {
  return users.find(user => user.email === email);
};

export const findById = (id: number): User | undefined => {
  return users.find(user => user.id === id);
};