import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db, comments, posts, users, type Comment } from "../schema";

export type NewCommentInput = {
  postId: string;
  userId: string;
  body: string;
};

export const createComment = (input: NewCommentInput): Comment => {
  const post = db.select().from(posts).where(eq(posts.id, input.postId)).get();
  if (!post) {
    throw new Error("Post not found");
  }

  const user = db.select().from(users).where(eq(users.id, input.userId)).get();
  if (!user) {
    throw new Error("User not found");
  }

  const comment: Comment = {
    id: randomUUID(),
    postId: input.postId,
    userId: input.userId,
    body: input.body,
    createdAt: new Date().toISOString(),
  };

  db.insert(comments).values(comment).run();
  return comment;
};

export const getAllComments = () => db.select().from(comments);
export const getCommentById = (id: string) =>
  db.select().from(comments).where(eq(comments.id, id)).get();
export const getCommentsByPostId = (postId: string) =>
  db.select().from(comments).where(eq(comments.postId, postId));
