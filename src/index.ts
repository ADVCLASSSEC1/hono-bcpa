import { Hono } from 'hono'
import { Hono } from 'hono';
import userRoutes from './routes/user.routes';
import postRoutes from './routes/post.routes';
import commentRoutes from './routes/comment.routes';

const app = new Hono() 



// Modular routing integration [cite: 60]
app.route('/users', userRoutes);
app.route('/posts', postRoutes);
app.route('/comments', commentRoutes);


app.get('/', (c) => {
  return c.text('Hello Hono!')

})

/**
 * 1. In-Memory User Store [cite: 6]
 * Each user object follows the required structure has an id, name, email, password [cite: 8, 9, 10, 11, 12, 13, 14]
 */
interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

const users: User[] = []

/**
 * 2. Get All Users 
 */
app.get('/users', (c) => {
  return c.json(users) // Returns a list of all users e.g [cite: 19]
})

/**
 * 3. Get User by ID [cite: 20]
 * target: GET /users/:id [cite: 22]
 */
app.get('/users/:id', (c) => {
  const id = c.req.param('id')
  const user = users.find((u) => u.id === id)

  if (!user) {
    // Return a proper error response if not found e.g [cite: 26]
    return c.json({ error: 'User not found' }, 404)
  }

  return c.json(user) // Return a single user by their id e.g [cite: 24]
})

/**
 * 4. Signup (Create User) [cite: 27]
 * target: POST /signup [cite: 29]
 */
app.post('/signup', async (c) => {
  const body = await c.req.json()
  const { name, email, password } = body

  // Bonus: Prevent duplicate emails e.g [cite: 40]
  const existingUser = users.find((u) => u.email === email)
  if (existingUser) {
    return c.json({ error: 'Email already exists' }, 400)
  }

  // Generate a unique id for each user 
  const newUser: User = {
    id: crypto.randomUUID(),
    name,
    email,
    password
  }

  users.push(newUser) // Store it in memory e.g [cite: 31]

  // Return the created user (Bonus: excluding password) 
  const { password: _, ...userWithoutPassword } = newUser
  return c.json(userWithoutPassword, 201)
})

/**
 * 5. Signin (Login) [cite: 42]
 * Endpoint: POST /signin [cite: 44]
 */
app.post('/signin', async (c) => {
  const body = await c.req.json()
  const { email, password } = body

  // Check if the user exists [cite: 53]
  const user = users.find((u) => u.email === email)

  // Validate password and return error if invalid [cite: 54, 56] , 401 for unauthorized
  if (!user || user.password !== password) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  // Return success message or user data if valid 
  return c.json({
    message: 'Signin successful',
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  })
})

export default app

