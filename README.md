# Finance Dashboard

A full-stack web application for managing personal finances with role-based access control, real-time analytics, and comprehensive financial record management.

Built with **React** + **Vite** (frontend) and **Node.js** + **Express** (backend), powered by **SQLite** database.

---

## 📋 Overview

The Finance Dashboard is a complete financial management system that allows users to:
- Track income and expenses with categorization
- View analytics and trends with interactive charts
- Manage financial records with filtering and search
- Control access through role-based permissions (Viewer, Analyst, Admin)
- Authenticate securely with JWT tokens

### Key Features
✅ **Authentication** — JWT-based login with secure password hashing  
✅ **Role-Based Access Control** — Three tiers of permissions  
✅ **Financial Records** — Create, read, update, delete transactions  
✅ **Dashboard Analytics** — Summary stats, trends, category breakdown  
✅ **User Management** — Admin panel for user administration  
✅ **Real-time Charts** — Monthly/weekly trends with Recharts  
✅ **Search & Filter** — Advanced filtering by date, category, type, and text  
✅ **Pagination** — Efficient data loading with pagination support  

---

## 🏗️ Architecture

```
finance-dashboard/
├── client/                    # React frontend (Vite)
│   ├── src/
│   │   ├── pages/            # Login, Dashboard, Records, Users
│   │   ├── components/       # Reusable UI components
│   │   ├── api.js            # HTTP client
│   │   └── AuthProvider.jsx  # Auth context
│   ├── package.json
│   └── vite.config.js
│
├── server/                    # Node.js backend (Express)
│   ├── routes/               # API endpoints
│   ├── middleware/           # Auth, validation
│   ├── db/                   # Database connection & migrations
│   ├── server.js             # Express app
│   └── package.json
│
└── README.md                 # This file
```

### Data Flow

```
Browser → Vite Dev Server (React)
            ↓
        HTTP Requests
            ↓
        Express API
            ↓
        SQLite Database
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 16+ and npm 7+
- **Git**

### Setup (2 minutes)

#### 1. Clone & Install

```bash
# Navigate to project directory
cd finance_dashboard

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
cd ..
```

#### 2. Initialize Database

```bash
cd server

# Create database tables
npm run migrate

# Seed with demo data
npm run seed

cd ..
```

#### 3. Start the Application

**Terminal 1 — Start Backend:**
```bash
cd server
npm start
# Server runs on http://localhost:4000
```

**Terminal 2 — Start Frontend:**
```bash
cd client
npm run dev
# Frontend runs on http://localhost:5173
```

#### 4. Login

Open [http://localhost:5173](http://localhost:5173) and use demo credentials:

| Email | Password | Role |
|---|---|---|
| admin@example.com | admin123 | Admin |
| analyst@example.com | analyst123 | Analyst |
| viewer@example.com | viewer123 | Viewer |

---

## 📚 User Roles & Permissions

### Viewer
- 👁️ View dashboard summary and analytics
- 👁️ View all financial records (read-only)
- ❌ Cannot create, edit, or delete records

### Analyst
- 👁️ Full access to records and dashboard
- ✏️ Create new records
- ✏️ Edit their own records
- ❌ Cannot delete records or manage users

### Admin
- 🔑 Full system access
- ✏️ Manage all financial records
- 🗑️ Delete records
- 👥 Create, edit, deactivate users
- 👥 View all users

---

## 🔌 Common API Endpoints

All requests should include `Authorization: Bearer {token}` header.

### Authentication
```
POST   /api/auth/login          # Login with credentials
GET    /api/auth/me             # Get current user info
```

### Financial Records
```
GET    /api/records             # List records (with filters)
GET    /api/records/:id         # Get single record
POST   /api/records             # Create record (analyst+)
PATCH  /api/records/:id         # Update record (analyst+)
DELETE /api/records/:id         # Delete record (admin only)
```

### Dashboard Analytics
```
GET    /api/dashboard/summary   # Total income, expenses, net
GET    /api/dashboard/by-category    # Breakdown by category
GET    /api/dashboard/monthly-trend  # Monthly trends (12 months)
GET    /api/dashboard/weekly-trend   # Weekly trends (8 weeks)
```

### User Management (Admin Only)
```
GET    /api/users               # List all users
GET    /api/users/:id           # Get user details
POST   /api/users               # Create new user
PATCH  /api/users/:id           # Update user
DELETE /api/users/:id           # Deactivate user
```

### Example Requests

**Login:**
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "analyst@example.com",
    "password": "analyst123"
  }'
```

**Create a Record:**
```bash
curl -X POST http://localhost:4000/api/records \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 500.00,
    "type": "expense",
    "category": "Groceries",
    "date": "2024-01-20",
    "notes": "Weekly shopping"
  }'
```

**Get Dashboard Summary:**
```bash
curl -X GET "http://localhost:4000/api/dashboard/summary?date_from=2024-01-01&date_to=2024-12-31" \
  -H "Authorization: Bearer {token}"
```

---

## 📁 Project Structure Details

### Frontend (`client/`)
- **Framework**: React 19
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **Charts**: Recharts
- **Components**: 10+ reusable UI components

**Key Files:**
- `src/App.jsx` — Main router and layout
- `src/AuthProvider.jsx` — Authentication context
- `src/api.js` — API client functions
- `src/pages/` — Page components (Login, Dashboard, Records, Users)
- `src/components/` — Reusable components (Charts, Modal, Navbar, etc.)

### Backend (`server/`)
- **Framework**: Express 5
- **Database**: SQLite + Knex.js
- **Auth**: JWT + bcryptjs
- **Validation**: express-validator
- **Rate Limiting**: express-rate-limit

**Key Files:**
- `server.js` — Express app setup
- `routes/auth.js` — Login & user info endpoints
- `routes/users.js` — User CRUD operations
- `routes/records.js` — Financial records CRUD
- `routes/dashboard.js` — Analytics endpoints
- `db/knex.js` — Database connection
- `db/migrate.js` — Table creation
- `db/seed.js` — Demo data

---

## ⚙️ Configuration

### Frontend Configuration
Create `client/.env`:
```env
VITE_API_BASE_URL=http://localhost:4000
```

### Backend Configuration
Create `server/.env`:
```env
NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:5173
JWT_SECRET=your-super-secret-key
```

---

## 🧪 Testing the Application

### Test Create Record (as Analyst)
1. Login as `analyst@example.com`
2. Navigate to Records page
3. Click "Add Record"
4. Fill form: Amount: 100, Type: Expense, Category: Food, Date: Today
5. Click "Save"

### Test Dashboard Analytics
1. Any authenticated user can view `/` (Dashboard Page)
2. View summary statistics
3. Check category breakdown pie chart
4. View monthly and weekly trends

### Test Admin Features
1. Login as `admin@example.com`
2. Navigate to "Users" page
3. View all users
4. Try creating a new user
5. Edit or deactivate existing users

### Test Role-Based Access
- **Viewer**: Can see data but not create/edit
- **Analyst**: Can create their own records
- **Admin**: Can do everything

---

## 🔐 Security Features

✅ **Password Hashing** — bcryptjs with salt rounds  
✅ **JWT Authentication** — 8-hour token expiry  
✅ **Role-Based Access Control** — Middleware-enforced  
✅ **Input Validation** — express-validator on all endpoints  
✅ **SQL Injection Prevention** — Knex.js parameterized queries  
✅ **CORS Protection** — Configurable origin  
✅ **Rate Limiting** — 100 requests per 15 minutes  
✅ **Soft Deletes** — Records marked as deleted, not removed  

---

## 📊 Database Schema

### Users Table
- `id` — Primary key
- `name` — User name
- `email` — Unique email
- `password_hash` — Hashed password
- `role` — viewer | analyst | admin
- `is_active` — Boolean flag
- `created_at` — Timestamp

### Financial Records Table
- `id` — Primary key
- `user_id` — Foreign key to users
- `amount` — Transaction amount
- `type` — income | expense
- `category` — Category name
- `date` — Transaction date
- `notes` — Optional description
- `deleted` — Soft delete flag
- `created_at` — Created timestamp
- `updated_at` — Last updated timestamp

---

## 🛠️ Development

### Available Scripts

**Backend:**
```bash
npm start              # Start Express server
npm run migrate        # Create database tables
npm run seed           # Populate demo data
```

**Frontend:**
```bash
npm run dev            # Start Vite dev server
npm run build          # Build for production
npm run lint           # Run ESLint
npm run preview        # Preview production build
```

### Adding Features

1. **New API Endpoint**:
   - Create route file in `server/routes/`
   - Add middleware for auth and validation
   - Export and mount in `server.js`

2. **New Page**:
   - Create component in `client/src/pages/`
   - Add route in `client/src/App.jsx`
   - Use API functions from `client/src/api.js`

3. **New Component**:
   - Create file in `client/src/components/`
   - Export as default
   - Import and use in pages or other components

---

## 📈 Performance Tips

**Backend:**
- Database queries are indexed on frequently searched columns
- Pagination prevents loading large datasets
- Rate limiting protects from abuse

**Frontend:**
- Route code-splitting with React Router
- Lazy component loading
- Image optimization via Vite
- Tailwind CSS purging in production

---

## ❌ Troubleshooting

### API Connection Issues
```
Problem: "Cannot reach http://localhost:4000"
Solution: 
1. Ensure server is running: cd server && npm start
2. Check CORS_ORIGIN in server/.env
3. Verify VITE_API_BASE_URL in client/.env
```

### Authentication Issues
```
Problem: "Unauthorized" or "Token expired"
Solution:
1. Clear localStorage: Run localStorage.clear() in browser console
2. Log in again
3. Check JWT_SECRET matches in server/.env
```

### Database Issues
```
Problem: "Database is locked"
Solution:
1. Close other server instances
2. Delete finance_dashboard.db
3. Run: npm run migrate && npm run seed
```

### Port Already in Use
```
Problem: "EADDRINUSE: address already in use :::4000"
Solution:
1. Kill process on port 4000
   On Windows (PowerShell):
   Get-Process -Id (Get-NetTCPConnection -LocalPort 4000).OwningProcess | Stop-Process
```

---

## 📚 Documentation

For detailed information, see:
- [Frontend Documentation](./client/README.md) — React app details
- [Backend Documentation](./server/README.md) — Express API details

---

## 📝 Problem Statement

This application fulfills the core requirements:

1. ✅ **User & Role Management** — Three roles with different permissions
2. ✅ **Financial Records CRUD** — Create, read, update, delete transactions
3. ✅ **Dashboard Analytics** — Summary stats, trends, category breakdown
4. ✅ **Access Control** — Middleware-enforced role-based permissions
5. ✅ **Validation & Error Handling** — Input validation and proper error responses
6. ✅ **Data Persistence** — SQLite database with Knex.js migrations

**Enhancements Included:**
- JWT authentication with 8-hour token expiry
- Pagination for efficient data loading
- Advanced search and filtering capabilities
- Soft delete functionality
- Rate limiting (100 requests per 15 min)
- Interactive charts with Recharts
- Role-based UI components
- Comprehensive error handling
- Input validation on all endpoints

---

## 📦 Dependencies

### Backend
- express@5.2.1
- better-sqlite3@12.8.0
- knex@3.2.9
- jsonwebtoken@9.0.3
- bcryptjs@2.4.3
- express-validator@7.3.2
- express-rate-limit@8.3.2
- cors@2.8.6

### Frontend
- react@19.2.4
- react-router-dom@6.16.0
- recharts@3.8.1
- tailwindcss@4.2.2
- vite@8.0.1

---

## 📄 License

This project is provided as-is for educational purposes.

---

## 🤝 Contributing

When contributing:
1. Follow existing code style
2. Write clear commit messages
3. Test new features before submitting
4. Update documentation if needed

---

## ❓ FAQ

**Q: What database does this use?**  
A: SQLite (file-based). Perfect for development; consider PostgreSQL for production.

**Q: How long do JWT tokens last?**  
A: 8 hours. Users will need to re-login after expiry.

**Q: Can I change user roles in production?**  
A: Yes, via the Admin panel or the `/api/users/:id` endpoint.

**Q: Is this production-ready?**  
A: Not yet. needs HTTPS, better error logging, and database backups before deploying.

**Q: How do I add a new role?**  
A: Modify the database schema validation and add role checks in middleware files. Or send local fetch calls to your database.

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review detailed docs in `client/README.md` and `server/README.md`
3. Check API responses in browser DevTools (Network tab)
4. Review server logs in terminal

---

**Last Updated**: April 2024  
**Version**: 1.0.0
