import { db } from "../db"
import { users } from "../db/schema"

export const createUser = async (name: string) => {
  return db.insert(users).values({ name }).returning()
}

export const getUsers = async () => {
  return db.select().from(users)
}
