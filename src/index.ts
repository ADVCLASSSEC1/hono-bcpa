<<<<<<< HEAD
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { initializeDatabase } from "./db/client.js";
import { commentsRouter } from "./routes/comments.routes.js";
import { postsRouter } from "./routes/posts.routes.js";
import { usersRouter } from "./routes/users.routes.js";

const app = new Hono();

initializeDatabase();

app.route("/users", usersRouter);
app.route("/posts", postsRouter);
app.route("/comments", commentsRouter);

const port = 3000;
serve({ fetch: app.fetch, port });

console.log(`Server running at http://localhost:${port}`);
=======
import { Hono } from 'hono'

const app = new Hono()

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

export default app
interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

const users: User[] = []
let idCounter = 1

app.get('/users', (c) => {
  return c.json(users)
})

app.get('/users/:id', (c) => {
  const id = c.req.param('id')
  const user = users.find(u => u.id === id)
  
  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }
  
  return c.json(user)
})

app.post('/signup', async (c) => {
  const body = await c.req.json()

  const existingUser = users.find(u => u.email === body.email)
  if (existingUser) {
    return c.json({ error: 'Email already exists' }, 400)
  }

  const newUser: User = {
    id: idCounter.toString(),
    name: body.name,
    email: body.email,
    password: body.password
  }
  
  idCounter++

  users.push(newUser)

  return c.json({ id: newUser.id, name: newUser.name, email: newUser.email }, 201)
})

app.post('/signin', async (c) => {
  const body = await c.req.json()


  const user = users.find(u => u.email === body.email)

  if (!user || user.password !== body.password) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }

  return c.json({ 
    message: 'Login successful', 
    user: { id: user.id, name: user.name, email: user.email } 
  })
})

export default app
>>>>>>> 562ce44d9cbe5b57222946c1c142b40b810d9688
