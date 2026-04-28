import { Hono } from "hono";
import { createComment, getAllComments, getCommentById, getCommentsByPostId } from "../services/commentService";

const router = new Hono();

router.get("/comments", (c) => {
  return c.json(getAllComments(), 200);
});

router.get("/comments/:id", (c) => {
  const id = c.req.param("id");
  const comment = getCommentById(id);

  if (!comment) {
    return c.json({ error: "Comment not found" }, 404);
  }

  return c.json(comment, 200);
});

router.get("/posts/:id/comments", (c) => {
  const postId = c.req.param("id");
  const comments = getCommentsByPostId(postId);
  return c.json(comments, 200);
});

router.post("/comments", async (c) => {
  const body = await c.req.json<{
    postId: string;
    userId: string;
    body: string;
  }>();

  const { postId, userId, body: content } = body;

  if (!postId || !userId || !content) {
    return c.json({ error: "postId, userId, and body are required" }, 400);
  }

  try {
    const createdComment = createComment({ postId, userId, body: content });
    return c.json(createdComment, 201);
  } catch (error) {
    return c.json({ error: (error as Error).message }, 404);
  }
});

export default router;
