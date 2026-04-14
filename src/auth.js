// src/auth.js
import { sign } from 'hono/jwt';
import { findUserByEmail, addUser, findUserById } from './users.js';

const JWT_SECRET = 'your-super-secret-key-change-this-in-production';

// Generate JWT token
export const generateToken = async (userId, email) => {
  const payload = {
    id: userId,
    email: email,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 // Expires in 24 hours
  };
  
  return await sign(payload, JWT_SECRET);
};

// Signup handler
export const signupHandler = async (c) => {
  try {
    const { name, email, password } = await c.req.json();
    
    // Validate required fields
    if (!name || !email || !password) {
      return c.json({ 
        success: false, 
        error: 'Name, email, and password are required' 
      }, 400);
    }
    
    // Check if user already exists
    if (findUserByEmail(email)) {
      return c.json({ 
        success: false, 
        error: 'Email already exists' 
      }, 400);
    }
    
    // Create new user
    const newUser = {
      id: crypto.randomUUID(),
      name,
      email,
      password, // In production, hash this!
      createdAt: new Date().toISOString()
    };
    
    addUser(newUser);
    
    // Generate JWT token
    const token = await generateToken(newUser.id, newUser.email);
    
    // Return user without password
    const { password: _, ...userWithoutPassword } = newUser;
    
    return c.json({
      success: true,
      message: 'Signup successful',
      user: userWithoutPassword,
      token
    }, 201);
    
  } catch (error) {
    return c.json({ 
      success: false, 
      error: 'Invalid request body' 
    }, 400);
  }
};

// Signin handler
export const signinHandler = async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    // Validate required fields
    if (!email || !password) {
      return c.json({ 
        success: false, 
        error: 'Email and password are required' 
      }, 400);
    }
    
    // Find user
    const user = findUserByEmail(email);
    
    // Check credentials
    if (!user || user.password !== password) {
      return c.json({ 
        success: false, 
        error: 'Invalid email or password' 
      }, 401);
    }
    
    // Generate new token
    const token = await generateToken(user.id, user.email);
    
    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    
    return c.json({
      success: true,
      message: 'Signin successful',
      user: userWithoutPassword,
      token
    }, 200);
    
  } catch (error) {
    return c.json({ 
      success: false, 
      error: 'Invalid request body' 
    }, 400);
  }
};