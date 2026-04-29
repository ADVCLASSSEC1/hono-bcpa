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
