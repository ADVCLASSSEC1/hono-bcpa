import { Hono } from 'hono'

const app = new Hono()


type User = {
  id: string
  name: string
  email: string
  password: string
}

const users: User[] = []


const generateId = () => crypto.randomUUID()


app.get('/users', (c) => {
  const safeUsers = users.map(({ password, ...rest }) => rest)
  return c.json(safeUsers)
})


app.get('/users/:id', (c) => {
  const id = c.req.param('id')

  const user = users.find((u) => u.id === id)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  const { password, ...safeUser } = user
  return c.json(safeUser)
})

//  SIGNUP
app.post('/signup', async (c) => {
  const body = await c.req.json()

  const { name, email, password } = body

  
  if (!name || !email || !password) {
    return c.json({ error: 'Missing fields' }, 400)
  }

  
  const existingUser = users.find((u) => u.email === email)
  if (existingUser) {
    return c.json({ error: 'Email already exists' }, 409)
  }

  const newUser: User = {
    id: generateId(),
    name,
    email,
    password,
  }

  users.push(newUser)

  const { password: _, ...safeUser } = newUser

  return c.json({
    message: 'User created successfully',
    user: safeUser,
  })
})



app.post('/signin', async (c) => {
  const { email, password } = await c.req.json()

  if (!email || !password) {
    return c.json({ error: 'Missing credentials' }, 400)
  }

  const user = users.find((u) => u.email === email)

  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  if (user.password !== password) {
    return c.json({ error: 'Invalid password' }, 401)
  }

  const { password: _, ...safeUser } = user

  return c.json({
    message: 'Login successful',
    user: safeUser,
  })
})

export default app