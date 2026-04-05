# Finance Dashboard — Backend API

Node.js + Express backend for the finance dashboard. Uses SQLite (via Knex.js) so no database server is needed — data lives in a single `finance_dashboard.db` file.

---

## Tech Stack

| Layer | Library |
|---|---|
| Framework | Express 4 |
| Database | SQLite via `better-sqlite3` |
| Query builder | Knex.js |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` |
| Validation | `express-validator` |
| Rate limiting | `express-rate-limit` |

---

## Project Structure

```
finance-backend/
├── src/
│   ├── server.js              # Entry point, middleware, routes
│   ├── db/
│   │   ├── knex.js            # Database connection
│   │   ├── migrate.js         # Creates tables
│   │   └── seed.js            # Demo users + records
│   ├── middleware/
│   │   ├── auth.js            # JWT verify + requireRole()
│   │   └── validate.js        # express-validator error handler
│   └── routes/
│       ├── auth.js            # POST /login, GET /me
│       ├── users.js           # User CRUD (admin)
│       ├── records.js         # Financial records CRUD
│       └── dashboard.js       # Aggregation endpoints
├── .env.example
└── package.json
```

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env — set JWT_SECRET to a long random string

# 3. Create database tables
npm run migrate

# 4. Load demo data (optional)
npm run seed

# 5. Start the server
npm run dev       # development (nodemon)
npm start         # production
```

Demo accounts created by seed:

| Email | Password | Role |
|---|---|---|
| admin@demo.com | admin123 | admin |
| analyst@demo.com | analyst123 | analyst |
| viewer@demo.com | viewer123 | viewer |

---

## Role Permissions

| Endpoint | viewer | analyst | admin |
|---|:---:|:---:|:---:|
| GET /api/auth/login | ✓ | ✓ | ✓ |
| GET /api/auth/me | ✓ | ✓ | ✓ |
| GET /api/records | ✓ | ✓ | ✓ |
| POST /api/records | ✗ | ✓ | ✓ |
| PATCH /api/records/:id | ✗ | own only | ✓ |
| DELETE /api/records/:id | ✗ | ✗ | ✓ |
| GET /api/dashboard/* | ✗ | ✓ | ✓ |
| GET /api/users | ✗ | ✗ | ✓ |
| POST/PATCH/DELETE /api/users | ✗ | ✗ | ✓ |

---

## API Reference

### Auth

**POST /api/auth/login**
```json
{ "email": "admin@demo.com", "password": "admin123" }
```
Returns `{ token, user }`. Include the token as `Authorization: Bearer <token>` on all other requests.

**GET /api/auth/me** — returns current user profile.

---

### Financial Records

**GET /api/records** — paginated list with filters

Query params:
- `type` — `income` or `expense`
- `category` — e.g. `Rent`
- `date_from`, `date_to` — `YYYY-MM-DD`
- `search` — searches notes field
- `page`, `limit` — pagination (default page=1, limit=20)

Response:
```json
{
  "data": [...],
  "pagination": { "page": 1, "limit": 20, "total": 60, "pages": 3 }
}
```

**GET /api/records/:id**

**POST /api/records** _(analyst, admin)_
```json
{
  "amount": 2500.00,
  "type": "income",
  "category": "Salary",
  "date": "2025-01-15",
  "notes": "January salary"
}
```

**PATCH /api/records/:id** _(analyst owns record, admin any)_

**DELETE /api/records/:id** _(admin only, soft delete)_

---

### Dashboard

All dashboard endpoints require `analyst` or `admin` role.

**GET /api/dashboard/summary** `?date_from=&date_to=`
```json
{
  "total_income": 12500.00,
  "total_expenses": 8200.00,
  "net_balance": 4300.00,
  "record_count": 47
}
```

**GET /api/dashboard/by-category** `?date_from=&date_to=`
```json
[
  { "category": "Salary", "income": 10000, "expense": 0, "net": 10000 },
  { "category": "Rent",   "income": 0, "expense": 2500, "net": -2500 }
]
```

**GET /api/dashboard/monthly-trend** `?months=12`
```json
[{ "month": "2025-01", "income": 5200, "expense": 3100, "net": 2100 }]
```

**GET /api/dashboard/weekly-trend** `?weeks=8`

**GET /api/dashboard/recent** `?limit=10`

---

### Users _(admin only)_

**GET /api/users** — list all users

**GET /api/users/:id** — user detail (admin or self)

**POST /api/users**
```json
{ "name": "Bob", "email": "bob@co.com", "password": "secret123", "role": "analyst" }
```

**PATCH /api/users/:id** — update name, email, role, is_active, password

**DELETE /api/users/:id** — deactivates user (soft delete)

---

## Connecting to React

```js
// src/api.js — minimal fetch wrapper
const BASE = 'http://localhost:4000/api';

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(BASE + path, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...options
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Usage:
// const { token } = await apiFetch('/auth/login', {
//   method: 'POST',
//   body: JSON.stringify({ email, password })
// });
// localStorage.setItem('token', token);
//
// const summary = await apiFetch('/dashboard/summary?date_from=2025-01-01');
```

---

## Design Decisions

- **SQLite** — zero-config, single file, ideal for a dashboard project. Swap to PostgreSQL by changing the Knex config client and connection string.
- **Soft deletes** — records and user deactivation are reversible. Hard deletes are never used.
- **Analyst restriction** — analysts can only PATCH their own records, preventing accidental overwrites of others' data.
- **JWT, 8h expiry** — stateless auth keeps the backend simple. Refresh tokens are a natural next step for production.
- **Global error handler** — all async errors bubble up to one place; no try/catch repetition in routes (except where we need custom status codes).
