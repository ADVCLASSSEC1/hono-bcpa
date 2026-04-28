import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db, posts, users, type Post } from "../schema";

export type NewPostInput = {
  userId: string;
  title: string;
  content: string;
};

export const createPost = (input: NewPostInput): Post => {
  const user = db.select().from(users).where(eq(users.id, input.userId)).get();
  if (!user) {
    throw new Error("User not found");
  }

  const post: Post = {
    id: randomUUID(),
    userId: input.userId,
    title: input.title,
    content: input.content,
    createdAt: new Date().toISOString(),
  };

  db.insert(posts).values(post).run();
  return post;
};

export const getAllPosts = () => db.select().from(posts);
export const getPostById = (id: string) => db.select().from(posts).where(eq(posts.id, id)).get();
export const getPostsByUserId = (userId: string) =>
  db.select().from(posts).where(eq(posts.userId, userId));
