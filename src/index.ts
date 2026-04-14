import { Hono } from 'hono'

const app = new Hono()

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

type User={
  id: string
  name: string
  email: string
  password: string
}


const users: User[] = []

const generateId = () => Math.random().toString(36).substr(2, 9)


app.get('/users/:id', async(c) => {
  const id = c.req.param('id')
  const user = users.find((u) => u.id === id)
  if (!user) {
    return c.json({ message: 'User not found' }, 404)
  }
  return c.json(user)
})



app.post('signup', async (c) => {

  const body = await c.req.json()
  const { name, email, password } = body

  if (!name || !email || !password) {
    return c.json({ message: 'Missing required fields' }, 400)
  }


  const existingUser = users.find((u) => u.email === email)
  if (existingUser) {
    return c.json({ message: 'Email already in use' }, 400)
  }

  const newUser: User = {
    id: generateId(),
    name,
    email,
    password
  }
  users.push(newUser)

  return c.json({message: "User created successfully", user: newUser}) })




  app.post('signin', async (c) => {
    const body = await c.req.json()
    const { email, password } = body

    const user = users.find((u) => u.email === email)
    if (!user || user.password !== password) {
      return c.json({ message: 'Invalid email or password' }, 401)
    }

  return c.json({ message: 'Sign in successful', user }) })

export default app
