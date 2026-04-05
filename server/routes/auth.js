// src/routes/auth.js
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const knex = require('../db/knex');
const { authenticate, JWT_SECRET } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required')
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;

      const user = await knex('users').where({ email }).first();
      if (!user || !user.is_active) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, {
        expiresIn: '8h'
      });

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/auth/me — returns the current authenticated user
router.get('/me', authenticate, (req, res) => {
  const { id, name, email, role, is_active, created_at } = req.user;
  res.json({ id, name, email, role, is_active, created_at });
});

module.exports = router;
