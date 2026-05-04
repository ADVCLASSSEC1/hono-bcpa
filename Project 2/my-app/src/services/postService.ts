import { db } from "../db"
import { posts } from "../db/schema"
import { eq } from "drizzle-orm"

export const createPost = async (data: {
  title: string
  content: string
  userId: number
}) => {
  return db.insert(posts).values(data).returning()
}

export const getPosts = async () => {
  return db.select().from(posts)
}

export const getPostsByUser = async (userId: number) => {
  return db.select().from(posts).where(eq(posts.userId, userId))
}
