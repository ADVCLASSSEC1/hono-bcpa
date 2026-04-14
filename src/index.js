import { Hono } from 'hono';
import { serve } from '@hono/node-server';

const app = new Hono();

app.get('/', (c) => {
  return c.json({
    name: 'Auth API with Hono',
    version: '1.0.0',
    status: 'Server is running!',
    endpoints: {
      'POST /signup': 'Create a new user account',
      'POST /signin': 'Login to existing account',
      'GET /users': 'Get all users',
      'GET /users/:id': 'Get user by ID'
    }
  });
});

// Simple in-memory storage
const users = [];

app.post('/signup', async (c) => {
  try {
    const { name, email, password } = await c.req.json();
    
    if (!name || !email || !password) {
      return c.json({ error: 'All fields required' }, 400);
    }
    
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return c.json({ error: 'Email already exists' }, 400);
    }
    
    const newUser = {
      id: crypto.randomUUID(),
      name,
      email,
      password,
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    
    const { password: _, ...userWithoutPassword } = newUser;
    
    return c.json({ success: true, user: userWithoutPassword }, 201);
  } catch (error) {
    return c.json({ error: 'Invalid request' }, 400);
  }
});

app.post('/signin', async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    const user = users.find(u => u.email === email);
    
    if (!user || user.password !== password) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }
    
    const { password: _, ...userWithoutPassword } = user;
    
    return c.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    return c.json({ error: 'Invalid request' }, 400);
  }
});

app.get('/users', (c) => {
  const safeUsers = users.map(({ password, ...user }) => user);
  return c.json({ success: true, count: safeUsers.length, users: safeUsers });
});

app.get('/users/:id', (c) => {
  const id = c.req.param('id');
  const user = users.find(u => u.id === id);
  
  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }
  
  const { password, ...userWithoutPassword } = user;
  return c.json({ success: true, user: userWithoutPassword });
});

// Use port 3002 instead of 3000
const port = 3002;

serve({
  fetch: app.fetch,
  port: port,
  hostname: '0.0.0.0'
}, (info) => {
  console.log(`\n✅ Server is running!`);
  console.log(`📍 http://localhost:${info.port}`);
  console.log(`📍 http://127.0.0.1:${info.port}`);
  console.log(`\n🚀 Ready to accept requests\n`);
});