// src/routes/records.js
const router = require('express').Router();
const { body, query, param } = require('express-validator');
const knex = require('../db/knex');
const { authenticate, requireRole } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

router.use(authenticate);

// ── GET /api/records ─────────────────────────────────────────────────────────
// Accessible to: viewer, analyst, admin
// Query params: type, category, date_from, date_to, page, limit, search
router.get(
  '/',
  [
    query('type').optional().isIn(['income', 'expense']),
    query('date_from').optional().isDate(),
    query('date_to').optional().isDate(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 })
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { type, category, date_from, date_to, search } = req.query;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const offset = (page - 1) * limit;

      let qb = knex('financial_records')
        .join('users', 'financial_records.user_id', 'users.id')
        .select(
          'financial_records.*',
          'users.name as created_by'
        )
        .where('financial_records.deleted', false);

      if (type)      qb = qb.where('financial_records.type', type);
      if (category)  qb = qb.where('financial_records.category', category);
      if (date_from) qb = qb.where('financial_records.date', '>=', date_from);
      if (date_to)   qb = qb.where('financial_records.date', '<=', date_to);
      if (search)    qb = qb.where('financial_records.notes', 'like', `%${search}%`);

      const [{ total }] = await qb.clone().count('financial_records.id as total');
      const records = await qb.orderBy('financial_records.date', 'desc').limit(limit).offset(offset);

      res.json({
        data: records,
        pagination: {
          page,
          limit,
          total: Number(total),
          pages: Math.ceil(Number(total) / limit)
        }
      });
    } catch (err) { next(err); }
  }
);

// ── GET /api/records/:id ──────────────────────────────────────────────────────
router.get('/:id', param('id').isInt(), handleValidation, async (req, res, next) => {
  try {
    const record = await knex('financial_records')
      .where({ id: parseInt(req.params.id), deleted: false })
      .first();
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json(record);
  } catch (err) { next(err); }
});

// ── POST /api/records — analyst + admin only ──────────────────────────────────
router.post(
  '/',
  requireRole('analyst', 'admin'),
  [
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
    body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
    body('category').trim().notEmpty().withMessage('Category required'),
    body('date').isDate().withMessage('Date must be YYYY-MM-DD'),
    body('notes').optional().trim()
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { amount, type, category, date, notes } = req.body;
      const [id] = await knex('financial_records').insert({
        user_id: req.user.id,
        amount,
        type,
        category,
        date,
        notes: notes || null
      });
      const record = await knex('financial_records').where({ id }).first();
      res.status(201).json(record);
    } catch (err) { next(err); }
  }
);

// ── PATCH /api/records/:id — analyst + admin only ─────────────────────────────
router.patch(
  '/:id',
  requireRole('analyst', 'admin'),
  param('id').isInt(),
  [
    body('amount').optional().isFloat({ gt: 0 }),
    body('type').optional().isIn(['income', 'expense']),
    body('category').optional().trim().notEmpty(),
    body('date').optional().isDate(),
    body('notes').optional().trim()
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const { amount, type, category, date, notes } = req.body;

      const updates = {};
      if (amount !== undefined)   updates.amount = amount;
      if (type !== undefined)     updates.type = type;
      if (category !== undefined) updates.category = category;
      if (date !== undefined)     updates.date = date;
      if (notes !== undefined)    updates.notes = notes;

      if (!Object.keys(updates).length) {
        return res.status(400).json({ error: 'No updatable fields provided' });
      }

      // Analysts can only edit their own records
      const record = await knex('financial_records').where({ id, deleted: false }).first();
      if (!record) return res.status(404).json({ error: 'Record not found' });

      if (req.user.role === 'analyst' && record.user_id !== req.user.id) {
        return res.status(403).json({ error: 'Analysts can only edit their own records' });
      }

      await knex('financial_records').where({ id }).update(updates);
      const updated = await knex('financial_records').where({ id }).first();
      res.json(updated);
    } catch (err) { next(err); }
  }
);

// ── DELETE /api/records/:id — admin only (soft delete) ────────────────────────
router.delete(
  '/:id',
  requireRole('admin'),
  param('id').isInt(),
  handleValidation,
  async (req, res, next) => {
    try {
      const id = parseInt(req.params.id);
      const count = await knex('financial_records')
        .where({ id, deleted: false })
        .update({ deleted: true });
      if (!count) return res.status(404).json({ error: 'Record not found' });
      res.json({ message: 'Record deleted' });
    } catch (err) { next(err); }
  }
);

module.exports = router;
