import { Database } from 'bun:sqlite';
import { drizzle } from 'drizzle-orm/bun-sqlite';
import { eq } from 'drizzle-orm';
import { comments, posts, users } from './schema.ts';

// initialize SQLite and enable foreign keys
const sqlite = new Database('dev.db');
sqlite.exec('PRAGMA foreign_keys = ON');

export const db = drizzle(sqlite, { schema: { users, posts, comments } });
export { sqlite };
export { eq };
export { comments, posts, users };
