import { Hono } from "hono";
import {
  createUser,
  getAllPublicUsers,
  getPostsForUser,
  getPublicUserById,
  getUserByEmail,
  validateUser,
} from "../services/userService";

const router = new Hono();

router.get("/users", (c) => {
  return c.json(getAllPublicUsers(), 200);
});

router.get("/users/:id", (c) => {
  const id = c.req.param("id");
  const user = getPublicUserById(id);

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  return c.json(user, 200);
});

router.post("/signup", async (c) => {
  const body = await c.req.json<{
    name: string;
    email: string;
    password: string;
  }>();

  const { name, email, password } = body;

  if (!name || !email || !password) {
    return c.json({ error: "name, email, and password are required" }, 400);
  }

  if (getUserByEmail(email)) {
    return c.json({ error: "Email already in use" }, 409);
  }

  const createdUser = createUser({ name, email, password });
  return c.json(
    {
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        createdAt: createdUser.createdAt,
      },
    },
    201
  );
});

router.post("/signin", async (c) => {
  const body = await c.req.json<{ email: string; password: string }>();
  const { email, password } = body;

  if (!email || !password) {
    return c.json({ error: "email and password are required" }, 400);
  }

  const user = validateUser(email, password);

  if (!user) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  return c.json({ message: "Signin successful", user }, 200);
});

router.get("/users/:id/posts", (c) => {
  const userId = c.req.param("id");
  const user = getPublicUserById(userId);

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  const posts = getPostsForUser(userId);
  return c.json(posts, 200);
});

export default router;
