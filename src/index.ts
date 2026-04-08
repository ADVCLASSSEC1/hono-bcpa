import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => {
  return c.text("Hello This is nigus!");
});

export default app;
