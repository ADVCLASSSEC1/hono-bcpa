import { Hono } from "hono";
import { z } from "zod";
import { createUser, getPostsByUserId, getUserById, getUsers } from "../services/api.service.js";

const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email()
});

export const usersRouter = new Hono();

usersRouter.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = createUserSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: parsed.error.flatten() }, 400);
  }

  try {
    const user = await createUser(parsed.data.name, parsed.data.email);
    return c.json(user, 201);
  } catch {
    return c.json({ error: "Unable to create user (email may already exist)." }, 400);
  }
});

usersRouter.get("/", async (c) => {
  const users = await getUsers();
  return c.json(users);
});

usersRouter.get("/:id/posts", async (c) => {
  const id = Number(c.req.param("id"));
  if (Number.isNaN(id)) {
    return c.json({ error: "Invalid user id." }, 400);
  }

  const user = await getUserById(id);
  if (!user) {
    return c.json({ error: "User not found." }, 404);
  }

  const posts = await getPostsByUserId(id);
  return c.json(posts);
});
