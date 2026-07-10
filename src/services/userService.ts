import { db, schema } from '../db';
import { eq } from 'drizzle-orm';
import type { NewUser, User } from '../db/schema';

export class UserService {
  async getAllUsers(): Promise<Omit<User, 'password'>[]> {
    const users = await db.select({
      id: schema.users.id,
      name: schema.users.name,
      email: schema.users.email,
      createdAt: schema.users.createdAt,
      updatedAt: schema.users.updatedAt,
    }).from(schema.users);
    return users;
  }

  async getUserById(id: string): Promise<Omit<User, 'password'> | null> {
    const users = await db.select({
      id: schema.users.id,
      name: schema.users.name,
      email: schema.users.email,
      createdAt: schema.users.createdAt,
      updatedAt: schema.users.updatedAt,
    }).from(schema.users).where(eq(schema.users.id, id));
    return users[0] || null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const users = await db.select().from(schema.users).where(eq(schema.users.email, email));
    return users[0] || null;
  }

  async createUser(data: Omit<NewUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<Omit<User, 'password'>> {
    const newUser = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await db.insert(schema.users).values(newUser);
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  async updateUser(id: string, data: Partial<Omit<NewUser, 'id'>>): Promise<Omit<User, 'password'> | null> {
    const existingUser = await this.getUserById(id);
    if (!existingUser) return null;

    await db.update(schema.users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(schema.users.id, id));

    return await this.getUserById(id);
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(schema.users).where(eq(schema.users.id, id));
    return true;
  }

  async validateCredentials(email: string, password: string): Promise<Omit<User, 'password'> | null> {
    const user = await this.getUserByEmail(email);
    if (!user || user.password !== password) return null;
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

export const userService = new UserService();
