import { Hono } from "hono";
import { z } from "zod";
import { createPost, getPosts } from "../services/api.service.js";

const createPostSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  userId: z.number().int().positive()
});

export const postsRouter = new Hono();

postsRouter.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = createPostSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: parsed.error.flatten() }, 400);
  }

  const post = await createPost(parsed.data.title, parsed.data.content, parsed.data.userId);
  if (!post) {
    return c.json({ error: "User not found." }, 404);
  }

  return c.json(post, 201);
});

postsRouter.get("/", async (c) => {
  const posts = await getPosts();
  return c.json(posts);
});

