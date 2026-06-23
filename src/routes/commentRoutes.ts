import { Hono } from 'hono';
import { commentService } from '../services/commentService';

const commentRoutes = new Hono();

commentRoutes.get('/comments', async (c) => {
  try {
    const comments = await commentService.getAllComments();
    return c.json(comments);
  } catch (error) {
    return c.json({ error: 'Failed to fetch comments' }, 500);
  }
});

commentRoutes.get('/comments/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const comment = await commentService.getCommentById(id);
    if (!comment) {
      return c.json({ error: 'Comment not found' }, 404);
    }
    return c.json(comment);
  } catch (error) {
    return c.json({ error: 'Failed to fetch comment' }, 500);
  }
});

commentRoutes.get('/posts/:postId/comments', async (c) => {
  try {
    const postId = c.req.param('postId');
    const comments = await commentService.getCommentsByPostId(postId);
    return c.json(comments);
  } catch (error) {
    return c.json({ error: 'Failed to fetch post comments' }, 500);
  }
});

commentRoutes.get('/users/:userId/comments', async (c) => {
  try {
    const userId = c.req.param('userId');
    const comments = await commentService.getCommentsByUserId(userId);
    return c.json(comments);
  } catch (error) {
    return c.json({ error: 'Failed to fetch user comments' }, 500);
  }
});

commentRoutes.post('/comments', async (c) => {
  try {
    const body = await c.req.json();
    const { postId, userId, content } = body;

    if (!postId || !userId || !content) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const comment = await commentService.createComment({ postId, userId, content });
    return c.json({
      message: 'Comment created successfully',
      comment,
    });
  } catch (error) {
    return c.json({ error: 'Failed to create comment' }, 500);
  }
});

commentRoutes.put('/comments/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const { userId, content } = body;

    if (!userId) {
      return c.json({ error: 'Missing userId' }, 400);
    }

    const updateData: { content?: string } = {};
    if (content) updateData.content = content;

    const comment = await commentService.updateComment(id, userId, updateData);
    if (!comment) {
      return c.json({ error: 'Comment not found or unauthorized' }, 404);
    }

    return c.json({
      message: 'Comment updated successfully',
      comment,
    });
  } catch (error) {
    return c.json({ error: 'Failed to update comment' }, 500);
  }
});

commentRoutes.delete('/comments/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const { userId } = await c.req.json();

    if (!userId) {
      return c.json({ error: 'Missing userId' }, 400);
    }

    const success = await commentService.deleteComment(id, userId);
    if (!success) {
      return c.json({ error: 'Comment not found or unauthorized' }, 404);
    }

    return c.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    return c.json({ error: 'Failed to delete comment' }, 500);
  }
});

export default commentRoutes;
