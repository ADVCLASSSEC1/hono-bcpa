import { Hono } from "hono";
import { createPost, getAllPosts, getPostById } from "../services/postService";

const router = new Hono();

router.get("/posts", (c) => {
  return c.json(getAllPosts(), 200);
});

router.get("/posts/:id", (c) => {
  const id = c.req.param("id");
  const post = getPostById(id);

  if (!post) {
    return c.json({ error: "Post not found" }, 404);
  }

  return c.json(post, 200);
});

router.post("/posts", async (c) => {
  const body = await c.req.json<{
    userId: string;
    title: string;
    content: string;
  }>();

  const { userId, title, content } = body;

  if (!userId || !title || !content) {
    return c.json({ error: "userId, title, and content are required" }, 400);
  }

  try {
    const createdPost = createPost({ userId, title, content });
    return c.json(createdPost, 201);
  } catch (error) {
    return c.json({ error: (error as Error).message }, 404);
  }
});

export default router;
