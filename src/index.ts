import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { users, addUser, findByEmail, findById } from './db/memory.js';
import { UserResponse } from './types.js';

const app = new Hono();

// 🔹 Middleware (logs every request)
app.use('*', async (c, next) => {
  console.log(`${c.req.method} ${c.req.url}`);
  await next();
});

// 🔹 Root route (test)
app.get('/', (c) => {
  return c.json({
    message: 'Server is working ✅',
    endpoints: [
      'GET /users',
      'GET /users/:id',
      'POST /signup',
      'POST /signin'
    ]
  });
});

// 🔹 Get All Users
app.get('/users', (c) => {
  const usersResponse: UserResponse[] = users.map(user => ({
    id: user.id,
    name: user.name,
    email: user.email
  }));

  return c.json(usersResponse);
});

// 🔹 Get User by ID
app.get('/users/:id', (c) => {
  const id = parseInt(c.req.param('id'));

  if (isNaN(id)) {
    return c.json({ error: 'Invalid ID' }, 400);
  }

  const user = findById(id);

  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }

  const userResponse: UserResponse = {
    id: user.id,
    name: user.name,
    email: user.email
  };

  return c.json(userResponse);
});

// 🔹 Signup
app.post('/signup', async (c) => {
  try {
    const body = await c.req.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return c.json({ error: 'Name, email, and password are required' }, 400);
    }

    if (findByEmail(email)) {
      return c.json({ error: 'Email already exists' }, 400);
    }

    const newUser = addUser({ name, email, password });

    const userResponse: UserResponse = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email
    };

    return c.json(userResponse, 201);
  } catch (error) {
    return c.json({ error: 'Invalid JSON body' }, 400);
  }
});

// 🔹 Signin
app.post('/signin', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password } = body;

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    const user = findByEmail(email);

    if (!user || user.password !== password) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    const userResponse: UserResponse = {
      id: user.id,
      name: user.name,
      email: user.email
    };

    return c.json({
      message: 'Login successful',
      user: userResponse
    });
  } catch (error) {
    return c.json({ error: 'Invalid JSON body' }, 400);
  }
});

// 🔹 Start server
const port = 5000;

serve({
  fetch: app.fetch,
  port
});

console.log(`Server running on http://localhost:${port}`);