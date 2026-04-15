import { Hono } from "hono";
import { cors } from "hono/cors";

type User = {
  id: string;
  name: string;
  email: string;
  password: string;
};

type PublicUser = Omit<User, "password">;

const app = new Hono();

// Optional: enable CORS if you're calling from a browser frontend
app.use(
  "*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

// 1. In-Memory User Store
const users: User[] = [];

// Small helpers
const toPublicUser = (u: User): PublicUser => ({
  id: u.id,
  name: u.name,
  email: u.email,
});

const generateId = () => {
  // Unique enough for in-memory demo purposes
  return crypto.randomUUID();
};

// 2. Get All Users
app.get("/users", (c) => {
  return c.json(users.map(toPublicUser), 200);
});

// 3. Get User by ID
app.get("/users/:id", (c) => {
  const id = c.req.param("id");
  const user = users.find((u) => u.id === id);

  if (!user) {
    return c.json(
      { error: "User not found", id },
      404
    );
  }

  return c.json(toPublicUser(user), 200);
});

// 4. Signup (Create User)
app.post("/signup", async (c) => {
  const body = await c.req.json<{
    name: string;
    email: string;
    password: string;
  }>();

  const { name, email, password } = body;

  // Basic validation
  if (!name  !email  !password) {
    return c.json(
      { error: "name, email, and password are required" },
      400
    );
  }

  // Prevent duplicate emails (optional bonus)
  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return c.json(
      { error: "Email already in use" },
      409
    );
  }

  const newUser: User = {
    id: generateId(),
    name,
    email,
    password,
  };

  users.push(newUser);

  // Return created user (excluding password is bonus)
  return c.json(
    { user: toPublicUser(newUser) },
    201
  );
});

// 5. Signin (Login)
app.post("/signin", async (c) => {
  const body = await c.req.json<{
    email: string;
    password: string;
  }>();

  const { email, password } = body;

  if (!email || !password) {
    return c.json(
      { error: "email and password are required" },
      400
    );
  }

  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    return c.json(
      { error: "Invalid credentials" },
      401
    );
  }

  if (user.password !== password) {
    return c.json(
      { error: "Invalid credentials" },
      401
    );
  }

  // Return success message or user data if valid
  return c.json(
    {
      message: "Signin successful",
      user: toPublicUser(user),
    },
    200
  );
});

export default app;