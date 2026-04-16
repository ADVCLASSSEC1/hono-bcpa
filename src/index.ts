import { Hono } from 'hono'
import type { Context } from 'hono'
import { v4 as uuidv4 } from 'uuid'

const app = new Hono()

type User = {
  id: string
  name: string
  email: string
  password: string
}

type SignupBody = {
  name?: string
  email?: string
  password?: string
}

type SigninBody = {
  email?: string
  password?: string
}

// In-memory storage
const users: User[] = []

app.get('/users', (c: Context) => {
  const safeUsers = users.map(({ password, ...rest }) => rest)
  return c.json(safeUsers)
})

app.get('/users/:id', (c: Context) => {
  const id = c.req.param('id')
  const user = users.find((u) => u.id === id)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  const { password, ...safeUser } = user
  return c.json(safeUser)
})

app.post('/signup', async (c: Context) => {
  const { name, email, password } = (await c.req.json()) as SignupBody

  if (!name  !email  !password) {
    return c.json({ error: 'All fields are required' }, 400)
  }

  const existingUser = users.find((u) => u.email === email)
  if (existingUser) {
    return c.json({ error: 'Email already exists' }, 400)
  }

  const newUser: User = {
    id: uuidv4(),
    name,
    email,
    password,
  }

  users.push(newUser)

  const { password: _, ...safeUser } = newUser
  return c.json(safeUser, 201)
})

app.post('/signin', async (c: Context) => {
  const { email, password } = (await c.req.json()) as SigninBody

  if (!email  !password) {
    return c.json({ error: 'Email and password are required' }, 400)
  }

  const user = users.find((u) => u.email === email)

  if (!user  user.password !== password) {
    return c.json({ error: 'Invalid email or password' }, 401)
  }

  const { password: _, ...safeUser } = user
  return c.json({
    message: 'Login successful',
    user: safeUser,
  })
})

export default app