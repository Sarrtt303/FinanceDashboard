// src/routes/dashboard.js
const router = require('express').Router();
const { query } = require('express-validator');
const knex = require('../db/knex');
const { authenticate, requireRole } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

// All dashboard routes require at least analyst level
router.use(authenticate, requireRole('analyst', 'admin'));

// Base query helper — non-deleted records in optional date range
function baseQuery(date_from, date_to) {
  let q = knex('financial_records').where('deleted', false);
  if (date_from) q = q.where('date', '>=', date_from);
  if (date_to)   q = q.where('date', '<=', date_to);
  return q;
}

// ── GET /api/dashboard/summary ────────────────────────────────────────────────
// Returns: total income, total expenses, net balance, record count
router.get(
  '/summary',
  [query('date_from').optional().isDate(), query('date_to').optional().isDate()],
  handleValidation,
  async (req, res, next) => {
    try {
      const { date_from, date_to } = req.query;
      const rows = await baseQuery(date_from, date_to)
        .select('type')
        .sum('amount as total')
        .count('id as count')
        .groupBy('type');

      let total_income = 0, total_expenses = 0, income_count = 0, expense_count = 0;
      for (const r of rows) {
        if (r.type === 'income') {
          total_income = +r.total;
          income_count = +r.count;
        } else {
          total_expenses = +r.total;
          expense_count = +r.count;
        }
      }

      res.json({
        total_income:   +total_income.toFixed(2),
        total_expenses: +total_expenses.toFixed(2),
        net_balance:    +(total_income - total_expenses).toFixed(2),
        record_count:   income_count + expense_count
      });
    } catch (err) { next(err); }
  }
);

// ── GET /api/dashboard/by-category ───────────────────────────────────────────
// Returns totals per category, split by income/expense
router.get(
  '/by-category',
  [query('date_from').optional().isDate(), query('date_to').optional().isDate()],
  handleValidation,
  async (req, res, next) => {
    try {
      const { date_from, date_to } = req.query;
      const rows = await baseQuery(date_from, date_to)
        .select('category', 'type')
        .sum('amount as total')
        .groupBy('category', 'type')
        .orderBy('total', 'desc');

      // Group into { category, income, expense, net }
      const map = {};
      for (const r of rows) {
        if (!map[r.category]) map[r.category] = { category: r.category, income: 0, expense: 0, net: 0 };
        if (r.type === 'income') map[r.category].income = +r.total;
        else                     map[r.category].expense = +r.total;
      }
      const data = Object.values(map).map((c) => ({
        ...c,
        net: +(c.income - c.expense).toFixed(2)
      }));

      res.json(data);
    } catch (err) { next(err); }
  }
);

// ── GET /api/dashboard/monthly-trend ─────────────────────────────────────────
// Returns month-by-month income and expense totals (last N months)
router.get(
  '/monthly-trend',
  [query('months').optional().isInt({ min: 1, max: 24 })],
  handleValidation,
  async (req, res, next) => {
    try {
      const months = parseInt(req.query.months) || 12;
      const cutoff = new Date();
      cutoff.setMonth(cutoff.getMonth() - months);
      const date_from = cutoff.toISOString().slice(0, 10);

      // SQLite: strftime('%Y-%m', date) gives YYYY-MM grouping
      const rows = await knex('financial_records')
        .where('deleted', false)
        .where('date', '>=', date_from)
        .select(knex.raw("strftime('%Y-%m', date) as month"), 'type')
        .sum('amount as total')
        .groupBy('month', 'type')
        .orderBy('month');

      // Pivot into [{ month, income, expense, net }]
      const map = {};
      for (const r of rows) {
        if (!map[r.month]) map[r.month] = { month: r.month, income: 0, expense: 0, net: 0 };
        if (r.type === 'income') map[r.month].income = +r.total;
        else                     map[r.month].expense = +r.total;
      }
      const data = Object.values(map).map((m) => ({
        ...m,
        net: +(m.income - m.expense).toFixed(2)
      }));

      res.json(data);
    } catch (err) { next(err); }
  }
);

// ── GET /api/dashboard/weekly-trend ──────────────────────────────────────────
// Returns last N weeks of income/expense
router.get(
  '/weekly-trend',
  [query('weeks').optional().isInt({ min: 1, max: 52 })],
  handleValidation,
  async (req, res, next) => {
    try {
      const weeks = parseInt(req.query.weeks) || 8;
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - weeks * 7);
      const date_from = cutoff.toISOString().slice(0, 10);

      const rows = await knex('financial_records')
        .where('deleted', false)
        .where('date', '>=', date_from)
        .select(knex.raw("strftime('%Y-W%W', date) as week"), 'type')
        .sum('amount as total')
        .groupBy('week', 'type')
        .orderBy('week');

      const map = {};
      for (const r of rows) {
        if (!map[r.week]) map[r.week] = { week: r.week, income: 0, expense: 0, net: 0 };
        if (r.type === 'income') map[r.week].income = +r.total;
        else                     map[r.week].expense = +r.total;
      }
      res.json(Object.values(map).map((w) => ({ ...w, net: +(w.income - w.expense).toFixed(2) })));
    } catch (err) { next(err); }
  }
);

// ── GET /api/dashboard/recent ─────────────────────────────────────────────────
// Returns last N financial records (default 10)
router.get(
  '/recent',
  [query('limit').optional().isInt({ min: 1, max: 50 })],
  handleValidation,
  async (req, res, next) => {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const records = await knex('financial_records')
        .join('users', 'financial_records.user_id', 'users.id')
        .select('financial_records.*', 'users.name as created_by')
        .where('financial_records.deleted', false)
        .orderBy('financial_records.date', 'desc')
        .limit(limit);

      res.json(records);
    } catch (err) { next(err); }
  }
);

module.exports = router;
