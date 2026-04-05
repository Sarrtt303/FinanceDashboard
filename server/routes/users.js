// src/routes/users.js
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { body, param } = require('express-validator');
const knex = require('../db/knex');
const { authenticate, requireRole } = require('../middleware/auth');
const { handleValidation } = require('..//middleware/validate');

// All user routes require authentication
router.use(authenticate);

const safeUser = (u) => ({
  id: u.id, name: u.name, email: u.email,
  role: u.role, is_active: u.is_active, created_at: u.created_at
});

// GET /api/users — admin only
router.get('/', requireRole('admin'), async (req, res, next) => {
  try {
    const users = await knex('users').select(
      'id', 'name', 'email', 'role', 'is_active', 'created_at'
    );
    res.json(users);
  } catch (err) { next(err); }
});

// GET /api/users/:id — admin or self
router.get('/:id', param('id').isInt(), handleValidation, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (req.user.role !== 'admin' && req.user.id !== id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const user = await knex('users').where({ id }).first();
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(safeUser(user));
  } catch (err) { next(err); }
});

// POST /api/users — admin only
router.post(
  '/',
  requireRole('admin'),
  [
    body('name').trim().notEmpty().withMessage('Name required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be ≥ 6 chars'),
    body('role').isIn(['viewer', 'analyst', 'admin']).withMessage('Invalid role')
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { name, email, password, role } = req.body;

      const existing = await knex('users').where({ email }).first();
      if (existing) {
        return res.status(409).json({ error: 'Email already in use' });
      }

      const password_hash = await bcrypt.hash(password, 10);
      const [id] = await knex('users').insert({ name, email, password_hash, role });
      const user = await knex('users').where({ id }).first();
      res.status(201).json(safeUser(user));
    } catch (err) { next(err); }
  }
);

// PATCH /api/users/:id — admin only
router.patch(
  '/:id',
  requireRole('admin'),
  param('id').isInt(),
  [
    body('name').optional().trim().notEmpty(),
    body('email').optional().isEmail(),
    body('role').optional().isIn(['viewer', 'analyst', 'admin']),
    body('is_active').optional().isBoolean()
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const { name, email, role, is_active, password } = req.body;

      const updates = {};
      if (name !== undefined)      updates.name = name;
      if (email !== undefined)     updates.email = email;
      if (role !== undefined)      updates.role = role;
      if (is_active !== undefined) updates.is_active = is_active;
      if (password)                updates.password_hash = await bcrypt.hash(password, 10);

      if (!Object.keys(updates).length) {
        return res.status(400).json({ error: 'No updatable fields provided' });
      }

      const count = await knex('users').where({ id }).update(updates);
      if (!count) return res.status(404).json({ error: 'User not found' });

      const user = await knex('users').where({ id }).first();
      res.json(safeUser(user));
    } catch (err) { next(err); }
  }
);

// DELETE /api/users/:id — admin only (deactivates, not hard delete)
router.delete('/:id', requireRole('admin'), param('id').isInt(), handleValidation, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (req.user.id === id) {
      return res.status(400).json({ error: 'Cannot deactivate yourself' });
    }
    const count = await knex('users').where({ id }).update({ is_active: false });
    if (!count) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deactivated' });
  } catch (err) { next(err); }
});

module.exports = router;
