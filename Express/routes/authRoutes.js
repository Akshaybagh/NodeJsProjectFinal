
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');
const { authGuard } = require('../middleware/authMiddleware');

const router = express.Router();


function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      emp_id: user.emp_id,
      email: user.email,
      role: user.usertype,
      status: user.status
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required' });

    const result = await pool.query(
      `SELECT id, emp_id, name, email, mobile, usertype, status, passwordhash
       FROM users WHERE email = $1`,
      [email]
    );

    if (result.rowCount === 0)
      return res.status(401).json({ message: 'Invalid credentials' });

    const user = result.rows[0];

    // check status (optional)
    if (user.status !== 'active') {
      return res.status(403).json({ message: 'User inactive' });
    }

    const ok = await bcrypt.compare(password, user.passwordhash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken(user);

    delete user.passwordhash; // don’t leak hash
    res.json({ user, token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me', authGuard, async (req, res) => {
  try {
    const { id } = req.user;
    const result = await pool.query(
      `SELECT id, emp_id, name, email, mobile, usertype, status
       FROM users WHERE id = $1`,
      [id]
    );
    if (result.rowCount === 0)
      return res.status(404).json({ message: 'User not found' });

    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/admin-only', authGuard, (req, res) => {
  if (req.user.role !== 'admin')
    return res.status(403).json({ message: 'Admins only' });

  res.json({ message: `Welcome Admin ${req.user.email}` });
});

module.exports = router;
