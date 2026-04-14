import { Hono } from 'hono';

const app = new Hono();

app.get('/', (c) => {
  return c.json({ message: 'Server is working!' });
});

const port = 3000;
console.log(`\n✅ Test server running at http://localhost:${port}\n`);
console.log('Press Ctrl+C to stop');

export default app;