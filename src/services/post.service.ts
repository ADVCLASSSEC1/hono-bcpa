/** 
 * the bussiness logic is encapsulated not directly interacting with the database only creating route or path for every post that the user want to make 
 * a layer between the databse and the API to process data
*/

import { db } from '../db'; // Your Drizzle DB instance
import { posts, comments } from '../db/schema';
import { eq } from 'drizzle-orm';

export const PostService = {
  // Creating and retrieving posts [cite: 87]
  create: async (data: { title: string; content: string; userId: string }) => {
    return await db.insert(posts).values(data).returning();
  },

  getAll: async () => {
    return await db.select().from(posts);
  },

  // Fetching comments for a specific post [cite: 90]
  getPostComments: async (postId: string) => {
    return await db.select().from(comments).where(eq(comments.postId, postId));
  }
};