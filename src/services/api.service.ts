import { db } from "../db/client.js";

type User = { id: number; name: string; email: string };
type Post = { id: number; title: string; content: string; user_id: number };
type Comment = { id: number; content: string; post_id: number };

export const createUser = (name: string, email: string) => {
  const result = db
    .prepare("INSERT INTO users (name, email) VALUES (?, ?)")
    .run(name, email);

  return db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(result.lastInsertRowid) as User;
};

export const getUsers = () => {
  return db.prepare("SELECT id, name, email FROM users").all() as User[];
};

export const getUserById = (id: number) => {
  return (db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(id) as User | undefined) ?? null;
};

export const createPost = (title: string, content: string, userId: number) => {
  const user = getUserById(userId);
  if (!user) return null;

  const result = db
    .prepare("INSERT INTO posts (title, content, user_id) VALUES (?, ?, ?)")
    .run(title, content, userId);

  return db
    .prepare("SELECT id, title, content, user_id FROM posts WHERE id = ?")
    .get(result.lastInsertRowid) as Post;
};

export const getPosts = () => {
  return db.prepare("SELECT id, title, content, user_id FROM posts").all() as Post[];
};

export const getPostsByUserId = (userId: number) => {
  return db.prepare("SELECT id, title, content, user_id FROM posts WHERE user_id = ?").all(userId) as Post[];
};

export const createComment = (content: string, postId: number) => {
  const post = db.prepare("SELECT id FROM posts WHERE id = ?").get(postId);
  if (!post) return null;

  const result = db.prepare("INSERT INTO comments (content, post_id) VALUES (?, ?)").run(content, postId);

  return db
    .prepare("SELECT id, content, post_id FROM comments WHERE id = ?")
    .get(result.lastInsertRowid) as Comment;
};

export const getComments = () => {
  return db.prepare("SELECT id, content, post_id FROM comments").all() as Comment[];
};
