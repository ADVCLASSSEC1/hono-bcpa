import { Hono } from 'hono'
import { v4 as uuidv4 } from 'uuid'

const app = new Hono()

// In-memory user store
type User = {
  id: string
  name: string
  email: string
  password: string
}

const users: User[] = []

app.get('/users', (c) => {
  // Optional: hide passwords
  const safeUsers = users.map(({ password, ...rest }) => rest)
  return c.json(safeUsers)
})

app.get('/users/:id', (c) => {
  const id = c.req.param('id')
  const user = users.find(u => u.id === id)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  const { password, ...safeUser } = user
  return c.json(safeUser)
})


app.post('/signup', async (c) => {
  const body = await c.req.json()
  const { name, email, password } = body

  if (!name || !email || !password) {
    return c.json({ error: 'All fields are required' }, 400)
  }

  const existingUser = users.find(u => u.email === email)
  if (existingUser) {
    return c.json({ error: 'Email already exists' }, 400)
  }

  const newUser: User = {
    id: uuidv4(),
    name,
    email,
    password
  }

  users.push(newUser)

  const { password: _, ...safeUser } = newUser

  return c.json(safeUser, 201)
})

app.post('/signin', async (c) => {
  const body = await c.req.json()
  const { email, password } = body

  const user = users.find(u => u.email === email)

  if (!user) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  if (user.password !== password) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  const { password: _, ...safeUser } = user

  return c.json({
    message: 'Login successful',
    user: safeUser
  })
})

export default app