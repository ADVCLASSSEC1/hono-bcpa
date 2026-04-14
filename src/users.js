// src/users.js
// In-memory user storage
export const users = [];

// Helper function to find user by email
export const findUserByEmail = (email) => {
  return users.find(user => user.email === email);
};

// Helper function to find user by ID
export const findUserById = (id) => {
  return users.find(user => user.id === id);
};

// Helper function to add new user
export const addUser = (user) => {
  users.push(user);
  return user;
};

// Helper function to get all users without passwords
export const getAllUsersWithoutPasswords = () => {
  return users.map(({ password, ...user }) => user);
};