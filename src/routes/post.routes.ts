/**
 * this is for grouping logically related endpoints
 * directs you to the inteded pages based on your request in the directory
 */
import { Hono } from 'hono';
import { PostService } from '../services/post.service';

const postRoutes = new Hono();

// Retrieve all posts [cite: 87]
postRoutes.get('/', async (c) => {
  const allPosts = await PostService.getAll();
  return c.json(allPosts);
});

// Create a post [cite: 87]
postRoutes.post('/', async (c) => {
  const body = await c.req.json();
  const newPost = await PostService.create(body);
  return c.json(newPost, 201);
});

// Get comments for a specific post [cite: 90]
postRoutes.get('/:id/comments', async (c) => {
  const postComments = await PostService.getPostComments(c.req.param('id'));
  return c.json(postComments);
});

export default postRoutes;
