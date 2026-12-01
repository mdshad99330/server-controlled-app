import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { supabase, isSupabaseConfigured } from '../config/supabase.js';
import { runtimeStore, ensureDefaultAdminHash } from '../data/defaultConfig.js';
import { authenticateToken, getJwtSecret } from '../middlewares/auth.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Register User
router.post('/register', async (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: 'Email, password, and name are required.' });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    if (isSupabaseConfigured) {
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (existingUser) {
        return res.status(400).json({ success: false, message: 'User already exists with this email.' });
      }

      const { data: newUser, error } = await supabase
        .from('users')
        .insert([{ email, password_hash: passwordHash, name, role: 'user' }])
        .select()
        .single();

      if (error) throw error;

      const token = jwt.sign({ id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role }, getJwtSecret(), { expiresIn: '7d' });
      return res.status(201).json({ success: true, token, user: { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role } });
    } else {
      await ensureDefaultAdminHash();
      const exists = runtimeStore.users.find(u => u.email.toLowerCase() === email);
      if (exists) {
        return res.status(400).json({ success: false, message: 'User already exists with this email.' });
      }

      const newUser = {
        id: `user_${Date.now()}`,
        email,
        passwordHash,
        name,
        role: 'user',
        created_at: new Date().toISOString()
      };
      runtimeStore.users.push(newUser);

      const token = jwt.sign({ id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role }, getJwtSecret(), { expiresIn: '7d' });
      return res.status(201).json({ success: true, token, user: { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role } });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
});

// Login User & Admin
router.post('/login', async (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required.' });
    }

    let user = null;

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !data) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }

      const isMatch = await bcrypt.compare(password, data.password_hash);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }

      user = { id: data.id, email: data.email, name: data.name, role: data.role };
    } else {
      await ensureDefaultAdminHash();
      const found = runtimeStore.users.find(u => u.email.toLowerCase() === email);
      if (!found) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }

      const isMatch = await bcrypt.compare(password, found.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }

      user = { id: found.id, email: found.email, name: found.name, role: found.role };
    }

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, getJwtSecret(), { expiresIn: '7d' });
    return res.json({ success: true, token, user });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// Get Current User Profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('users')
        .select('id, email, name, role, created_at')
        .eq('id', req.user.id)
        .single();
      if (!error && data) {
        return res.json({ success: true, user: data });
      }
    }
    res.json({ success: true, user: req.user });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to load profile.' });
  }
});

// Update Current User Profile Name
router.put('/me', authenticateToken, async (req, res) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
    }

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('users')
        .update({ name, updated_at: new Date().toISOString() })
        .eq('id', req.user.id)
        .select('id, email, name, role')
        .single();

      if (error) throw error;
      return res.json({ success: true, user: data });
    }

    const found = runtimeStore.users.find(u => u.id === req.user.id);
    if (found) found.name = name;
    return res.json({ success: true, user: { ...req.user, name } });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
});

export default router;
