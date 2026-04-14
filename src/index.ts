import { Hono } from 'hono'

const app = new Hono()

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

export default app
interface User {
  id: string;
  email: string;
  name: string;
  password: string;
}

const users: User[] = [];
let nextId = 1;

app.get('/users', (c) => {
  return c.json(users);
});

app.get('/users/:id', (c) => {
  const userId = c.req.param('id');
  const match = users.find(user => user.id === userId);
  
  if (!match) {
    return c.json({ error: 'User not found' }, 404);
  }
  
  return c.json(match);
});

app.post('/signup', async (c) => {
  const body = await c.req.json();
  
  if (users.some(u => u.email === body.email)) {
    return c.json({ error: 'Email already exists' }, 400);
  }

  const created: User = {
    id: String(nextId++),
    name: body.name,
    email: body.email,
    password: body.password
  };
  
  users.push(created);

  return c.json({ 
    id: created.id, 
    name: created.name, 
    email: created.email 
  }, 201);
});

app.post('/signin', async (c) => {
  const body = await c.req.json();
  
  const account = users.find(u => u.email === body.email && u.password === body.password);

  if (!account) {
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  return c.json({ 
    message: 'Login successful', 
    user: { 
      id: account.id, 
      name: account.name, 
      email: account.email 
    } 
  });
});
