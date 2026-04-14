import { Hono } from 'hono'

const app = new Hono()


const users = [
  {
    id: "1",
    name: "Siraj Abdulkadir",
    email: "Sira@gamil.com",
    password: "12345678"
  }
]


app.get('/users', (c) => {
  return c.json(users)
})


app.get('/users/:id', (c) => {
  const id = c.req.param('id')
  const user = users.find((u) => u.id === id)

  if (!user) {
    return c.json(
      { message: `User with ID ${id} not found` }, 
      404
    )
  }

  return c.json(user)
})

//signup
app.post('/signup', async (c) => {
  const { name, email, password } = await c.req.json()

  if (!name || !email || !password) {
    return c.json({ error: "Name, email, and password are required" }, 400)
  }

  const newUser = {
    id: (users.length + 1).toString(),
    name,
    email,
    password
  }

  users.push(newUser)

  return c.json(newUser, 201)
})

//signin 
app.post('/signin', async (c) => {
  const { email, password } = await c.req.json()

  
  const user = users.find((u) => u.email === email)


  if (!user || user.password !== password) {
    return c.json({ error: "Invalid email or password" }, 401)
  }


  return c.json({
    message: "Login successful",
    user: user
  })
})

export default app

