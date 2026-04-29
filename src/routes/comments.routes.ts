import { Hono } from "hono";
import { z } from "zod";
import { createComment, getComments } from "../services/api.service.js";

const createCommentSchema = z.object({
  content: z.string().min(1),
  postId: z.number().int().positive()
});

export const commentsRouter = new Hono();

commentsRouter.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = createCommentSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: parsed.error.flatten() }, 400);
  }

  const comment = await createComment(parsed.data.content, parsed.data.postId);
  if (!comment) {
    return c.json({ error: "Post not found." }, 404);
  }

  return c.json(comment, 201);
});

commentsRouter.get("/", async (c) => {
  const comments = await getComments();
  return c.json(comments);
});
