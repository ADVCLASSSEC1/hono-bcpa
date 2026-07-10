import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import userRoutes from './routes/userRoutes';
import postRoutes from './routes/postRoutes';
import commentRoutes from './routes/commentRoutes';

const app = new Hono();

app.route('/', userRoutes);
app.route('/', postRoutes);
app.route('/', commentRoutes);

app.get('/', (c) => {
  return c.json({
    message: 'Welcome to the API',
    endpoints: {
      users: {
        'GET /users': 'Get all users',
        'GET /users/:id': 'Get user by ID',
        'POST /signup': 'Create a new user',
        'POST /signin': 'Sign in a user',
        'PUT /users/:id': 'Update a user',
        'DELETE /users/:id': 'Delete a user',
      },
      posts: {
        'GET /posts': 'Get all posts',
        'GET /posts/:id': 'Get post by ID',
        'GET /users/:userId/posts': 'Get posts by user ID',
        'POST /posts': 'Create a new post',
        'PUT /posts/:id': 'Update a post',
        'DELETE /posts/:id': 'Delete a post',
      },
      comments: {
        'GET /comments': 'Get all comments',
        'GET /comments/:id': 'Get comment by ID',
        'GET /posts/:postId/comments': 'Get comments by post ID',
        'GET /users/:userId/comments': 'Get comments by user ID',
        'POST /comments': 'Create a new comment',
        'PUT /comments/:id': 'Update a comment',
        'DELETE /comments/:id': 'Delete a comment',
      },
    },
  });
});

const port = parseInt(process.env.PORT || '3000');

console.log(`Server is running on port ${port}`);

serve({
  fetch: app.fetch,
  port,
});