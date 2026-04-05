// src/middleware/auth.js
const jwt = require('jsonwebtoken');
const knex = require('../db/knex');

const JWT_SECRET = process.env.JWT_SECRET || 'change_me_in_production';

/**
 * Verifies the Bearer token and attaches req.user.
 * Returns 401 if missing or invalid.
 */
async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' });
  }

  const token = header.slice(7);
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const user = await knex('users')
    .where({ id: payload.sub, is_active: true })
    .first();

  if (!user) {
    return res.status(401).json({ error: 'User not found or inactive' });
  }

  req.user = user;
  next();
}

/**
 * Factory that returns a middleware allowing only the specified roles.
 * Usage: requireRole('admin', 'analyst')
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthenticated' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: requires one of [${roles.join(', ')}]`
      });
    }
    next();
  };
}

module.exports = { authenticate, requireRole, JWT_SECRET };
