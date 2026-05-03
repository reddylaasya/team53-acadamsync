// routes/auth.js
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findUserByEmail, db } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password required' });

  const user = findUserByEmail(email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  const { password: _, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, role, department } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'Name, email, and password required' });

  if (findUserByEmail(email))
    return res.status(409).json({ error: 'Email already registered' });

  const initials = name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  const colors = ['#5c4fd6', '#1d9e75', '#d85a30', '#ba7517', '#885ad6', '#185fa5'];
  const newUser = {
    id: 'u' + Date.now(),
    name,
    email,
    password: await bcrypt.hash(password, 10),
    role: role || 'faculty',
    department: department || 'General',
    avatar: initials,
    color: colors[Math.floor(Math.random() * colors.length)],
  };
  db.users.push(newUser);
  const token = jwt.sign({ userId: newUser.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  const { password: _, ...safeUser } = newUser;
  res.status(201).json({ token, user: safeUser });
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const { password: _, ...safeUser } = req.user;
  res.json(safeUser);
});

export default router;
