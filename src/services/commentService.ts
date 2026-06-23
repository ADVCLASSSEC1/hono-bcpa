import { db, schema } from '../db';
import { eq, and } from 'drizzle-orm';
import type { NewComment, Comment } from '../db/schema';

export class CommentService {
  async getAllComments(): Promise<Comment[]> {
    const comments = await db.select().from(schema.comments);
    return comments;
  }

  async getCommentById(id: string): Promise<Comment | null> {
    const comments = await db.select().from(schema.comments).where(eq(schema.comments.id, id));
    return comments[0] || null;
  }

  async getCommentsByPostId(postId: string): Promise<Comment[]> {
    const comments = await db.select().from(schema.comments).where(eq(schema.comments.postId, postId));
    return comments;
  }

  async getCommentsByUserId(userId: string): Promise<Comment[]> {
    const comments = await db.select().from(schema.comments).where(eq(schema.comments.userId, userId));
    return comments;
  }

  async createComment(data: Omit<NewComment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Comment> {
    const newComment = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await db.insert(schema.comments).values(newComment);
    return newComment;
  }

  async updateComment(id: string, userId: string, data: Partial<Omit<NewComment, 'id' | 'postId' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<Comment | null> {
    const existingComment = await this.getCommentById(id);
    if (!existingComment) return null;
    if (existingComment.userId !== userId) return null;

    await db.update(schema.comments)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(schema.comments.id, id));

    return await this.getCommentById(id);
  }

  async deleteComment(id: string, userId: string): Promise<boolean> {
    const existingComment = await this.getCommentById(id);
    if (!existingComment) return false;
    if (existingComment.userId !== userId) return false;

    await db.delete(schema.comments).where(eq(schema.comments.id, id));
    return true;
  }
}

export const commentService = new CommentService();
