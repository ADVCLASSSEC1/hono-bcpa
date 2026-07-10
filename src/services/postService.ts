import { db, schema } from '../db';
import { eq, and } from 'drizzle-orm';
import type { NewPost, Post } from '../db/schema';

export class PostService {
  async getAllPosts(): Promise<Post[]> {
    const posts = await db.select().from(schema.posts);
    return posts;
  }

  async getPostById(id: string): Promise<Post | null> {
    const posts = await db.select().from(schema.posts).where(eq(schema.posts.id, id));
    return posts[0] || null;
  }

  async getPostsByUserId(userId: string): Promise<Post[]> {
    const posts = await db.select().from(schema.posts).where(eq(schema.posts.userId, userId));
    return posts;
  }

  async createPost(data: Omit<NewPost, 'id' | 'createdAt' | 'updatedAt'>): Promise<Post> {
    const newPost = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await db.insert(schema.posts).values(newPost);
    return newPost;
  }

  async updatePost(id: string, userId: string, data: Partial<Omit<NewPost, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<Post | null> {
    const existingPost = await this.getPostById(id);
    if (!existingPost) return null;
    if (existingPost.userId !== userId) return null;

    await db.update(schema.posts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(schema.posts.id, id));

    return await this.getPostById(id);
  }

  async deletePost(id: string, userId: string): Promise<boolean> {
    const existingPost = await this.getPostById(id);
    if (!existingPost) return false;
    if (existingPost.userId !== userId) return false;

    await db.delete(schema.posts).where(eq(schema.posts.id, id));
    return true;
  }
}

export const postService = new PostService();
