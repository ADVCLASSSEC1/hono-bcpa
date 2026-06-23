import { Hono } from 'hono';
import { postService } from '../services/postService';

const postRoutes = new Hono();

postRoutes.get('/posts', async (c) => {
  try {
    const posts = await postService.getAllPosts();
    return c.json(posts);
  } catch (error) {
    return c.json({ error: 'Failed to fetch posts' }, 500);
  }
});

postRoutes.get('/posts/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const post = await postService.getPostById(id);
    if (!post) {
      return c.json({ error: 'Post not found' }, 404);
    }
    return c.json(post);
  } catch (error) {
    return c.json({ error: 'Failed to fetch post' }, 500);
  }
});

postRoutes.get('/users/:userId/posts', async (c) => {
  try {
    const userId = c.req.param('userId');
    const posts = await postService.getPostsByUserId(userId);
    return c.json(posts);
  } catch (error) {
    return c.json({ error: 'Failed to fetch user posts' }, 500);
  }
});

postRoutes.post('/posts', async (c) => {
  try {
    const body = await c.req.json();
    const { userId, title, content } = body;

    if (!userId || !title || !content) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const post = await postService.createPost({ userId, title, content });
    return c.json({
      message: 'Post created successfully',
      post,
    });
  } catch (error) {
    return c.json({ error: 'Failed to create post' }, 500);
  }
});

postRoutes.put('/posts/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const { userId, title, content } = body;

    if (!userId) {
      return c.json({ error: 'Missing userId' }, 400);
    }

    const updateData: { title?: string; content?: string } = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;

    const post = await postService.updatePost(id, userId, updateData);
    if (!post) {
      return c.json({ error: 'Post not found or unauthorized' }, 404);
    }

    return c.json({
      message: 'Post updated successfully',
      post,
    });
  } catch (error) {
    return c.json({ error: 'Failed to update post' }, 500);
  }
});

postRoutes.delete('/posts/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const { userId } = await c.req.json();

    if (!userId) {
      return c.json({ error: 'Missing userId' }, 400);
    }

    const success = await postService.deletePost(id, userId);
    if (!success) {
      return c.json({ error: 'Post not found or unauthorized' }, 404);
    }

    return c.json({ message: 'Post deleted successfully' });
  } catch (error) {
    return c.json({ error: 'Failed to delete post' }, 500);
  }
});

export default postRoutes;
