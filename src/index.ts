import { Hono } from 'hono'

const app = new Hono()

type User = {
  id: string
  name: string
  email: string
  password: string
}

const users: User[] = []

app.get('/users', (c) => {
  return c.json(users)
})

app.get('/users/:id', (c) => {
  const user = users.find(u => u.id === c.req.param('id'))

  if (!user) return c.json({ message: 'not found' }, 404)

  return c.json(user)
})

app.post('/signup', async (c) => {
  const { name, email, password } = await c.req.json()

  const newUser = {
    id: crypto.randomUUID(), name, email, password
  }

  users.push(newUser)

  return c.json(newUser)
})

app.post('/signin', async (c) => {
  const { email, password } = await c.req.json()

  const user = users.find(u => u.email === email)

  if (!user || user.password !== password) {
    return c.json({ message: 'invalid' }, 401)
  }

  return c.json({ message: 'success' })
})

export default app
