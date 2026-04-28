import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import userRoutes from "./routes/userRoutes";
import postRoutes from "./routes/postRoutes";
import commentRoutes from "./routes/commentRoutes";

const app = new Hono();

app.use(
  "*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

app.route("/", userRoutes);
app.route("/", postRoutes);
app.route("/", commentRoutes);

app.get("/", (c) => c.json({ message: "Hono REST API is running" }, 200));

if (import.meta.main) {
  serve({ fetch: app.fetch, port: 3000 });
}

export default app;
