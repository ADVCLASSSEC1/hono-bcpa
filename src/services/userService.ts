import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db, posts, users, type User } from "../schema";

export type PublicUser = Omit<User, "password">;
export type NewUserInput = {
  name: string;
  email: string;
  password: string;
};

const toPublicUser = (user: User): PublicUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

export const getAllUsers = () => db.select().from(users);
export const getAllPublicUsers = () => getAllUsers().map(toPublicUser);
export const getUserById = (id: string) => db.select().from(users).where(eq(users.id, id)).get();
export const getPublicUserById = (id: string) => {
  const user = getUserById(id);
  return user ? toPublicUser(user) : null;
};
export const getUserByEmail = (email: string) =>
  db.select().from(users).where(eq(users.email, email.toLowerCase())).get();

export const createUser = (input: NewUserInput) => {
  const normalizedEmail = input.email.toLowerCase();
  const user: User = {
    id: randomUUID(),
    name: input.name,
    email: normalizedEmail,
    password: input.password,
    createdAt: new Date().toISOString(),
  };

  db.insert(users).values(user).run();
  return user;
};

export const validateUser = (email: string, password: string): PublicUser | null => {
  const user = getUserByEmail(email);
  if (!user || user.password !== password) {
    return null;
  }
  return toPublicUser(user);
};

export const getPostsForUser = (userId: string) =>
  db.select().from(posts).where(eq(posts.userId, userId));
