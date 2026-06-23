import { Hono } from 'hono';
import { userService } from '../services/userService';

const userRoutes = new Hono();

userRoutes.get('/users', async (c) => {
  try {
    const users = await userService.getAllUsers();
    return c.json(users);
  } catch (error) {
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

userRoutes.get('/users/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const user = await userService.getUserById(id);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }
    return c.json(user);
  } catch (error) {
    return c.json({ error: 'Failed to fetch user' }, 500);
  }
});

userRoutes.post('/signup', async (c) => {
  try {
    const body = await c.req.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return c.json({ error: 'Missing fields' }, 400);
    }

    const existingUser = await userService.getUserByEmail(email);
    if (existingUser) {
      return c.json({ error: 'Email already exists' }, 409);
    }

    const user = await userService.createUser({ name, email, password });
    return c.json({
      message: 'User created successfully',
      user,
    });
  } catch (error) {
    console.error('Signup error:', error);
    return c.json({ error: 'Failed to create user', details: error instanceof Error ? error.message : String(error) }, 500);
  }
});

userRoutes.post('/signin', async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: 'Missing credentials' }, 400);
    }

    const user = await userService.validateCredentials(email, password);
    if (!user) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    return c.json({
      message: 'Login successful',
      user,
    });
  } catch (error) {
    return c.json({ error: 'Failed to sign in' }, 500);
  }
});

userRoutes.put('/users/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const { name, email, password } = body;

    const updateData: { name?: string; email?: string; password?: string } = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (password) updateData.password = password;

    const user = await userService.updateUser(id, updateData);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json({
      message: 'User updated successfully',
      user,
    });
  } catch (error) {
    return c.json({ error: 'Failed to update user' }, 500);
  }
});

userRoutes.delete('/users/:id', async (c) => {
  try {
    const id = c.req.param('id');
    await userService.deleteUser(id);
    return c.json({ message: 'User deleted successfully' });
  } catch (error) {
    return c.json({ error: 'Failed to delete user' }, 500);
  }
});

export default userRoutes;
