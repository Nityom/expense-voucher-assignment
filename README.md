# Expense Voucher Management System

A full-stack web application for managing employee expense vouchers with role-based access control for **ABC Company**.

## Features

| Feature | Employee | Director | Accounts |
|---------|----------|----------|----------|
| Create / Edit / Delete vouchers | Draft only | — | — |
| Upload signature | ✓ | ✓ | — |
| Submit for approval | ✓ | — | — |
| Approve / Reject vouchers | — | ✓ | — |
| View own vouchers | ✓ | — | — |
| View all vouchers | — | ✓ | ✓ |
| Search, filter, sort | ✓ | ✓ | ✓ |
| Dashboard with stats | ✓ | ✓ | ✓ |
| Print vouchers | — | — | ✓ |

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, React Hook Form, Axios, React Toastify
- **Backend**: Node.js, Express.js, Sequelize ORM, JWT Authentication, Multer (file uploads), bcrypt
- **Database**: SQLite (default — zero config) / PostgreSQL (optional)

## Quick Start

### Prerequisites
- Node.js 18+

### 1. Clone the repository

```bash
git clone <repo-url>
cd expense-voucher-assignment
```

### 2. Set up Backend

```bash
cd backend
cp .env.example .env       # Copy environment config
npm install                 # Install dependencies
npm run seed                # Create demo users
npm run dev                 # Start backend on :5000
```

### 3. Set up Frontend

```bash
cd frontend
npm install                 # Install dependencies
npm run dev                 # Start frontend on :5173
```

### 4. Open the app

Visit **http://localhost:5173**

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Employee | employee@example.com | password123 |
| Employee 2 | employee2@example.com | password123 |
| Director | director@example.com | password123 |
| Accounts | accounts@example.com | password123 |

## Voucher Workflow

```
Draft → (employee submits) → Submitted/Pending Approval
                                   ↓
                        Director Reviews
                        ↙              ↘
                  Approved           Rejected
                  (with sig)         (with reason)
                      ↓
              Visible to Accounts Team
```

1. Employee creates a voucher — saved as **Draft**
2. Employee uploads their signature
3. Employee submits the voucher
4. Director reviews and either **Approves** (with signature) or **Rejects** (with reason)
5. Accounts team can view all **Approved** vouchers for reimbursement processing

## API Reference

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | All | Get current user |

### Vouchers
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/vouchers` | All | List (role-filtered, supports search/filter/sort/pagination) |
| POST | `/api/vouchers` | Employee | Create voucher |
| GET | `/api/vouchers/:id` | All | Get voucher details |
| PUT | `/api/vouchers/:id` | Employee | Update draft voucher |
| DELETE | `/api/vouchers/:id` | Employee | Delete draft voucher |
| POST | `/api/vouchers/:id/submit` | Employee | Submit for approval |
| POST | `/api/vouchers/:id/approve` | Director | Approve voucher |
| POST | `/api/vouchers/:id/reject` | Director | Reject voucher |
| POST | `/api/vouchers/:id/employee-signature` | Employee | Upload employee signature |
| POST | `/api/vouchers/:id/director-signature` | Director | Upload director signature |

### Dashboard
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/dashboard` | All | Role-based stats |

### Query Parameters (GET /api/vouchers)
| Parameter | Description |
|-----------|-------------|
| `search` | Search by voucher #, employee name, title |
| `status` | Filter: `draft`, `submitted`, `approved`, `rejected` |
| `category` | Filter by expense category |
| `department` | Filter by department (partial match) |
| `startDate` / `endDate` | Filter by expense date range |
| `minAmount` / `maxAmount` | Filter by amount range |
| `sortBy` | Sort field: `createdAt`, `amount`, `expenseDate`, `status`, `voucherNumber` |
| `sortOrder` | `ASC` or `DESC` |
| `page` / `limit` | Pagination |

## Database Schema

### Users Table

```sql
CREATE TABLE users (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            VARCHAR(255) NOT NULL,
  email           VARCHAR(255) UNIQUE NOT NULL,
  password        VARCHAR(255) NOT NULL,         -- bcrypt hashed
  role            VARCHAR(20) NOT NULL,          -- employee | director | accounts
  employee_id     VARCHAR(100),                  -- optional user-defined ID
  department      VARCHAR(255),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Vouchers Table

```sql
CREATE TABLE vouchers (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  voucher_number        VARCHAR(50) UNIQUE NOT NULL,   -- e.g. EXP-2024-00001
  voucher_date          DATE NOT NULL,
  expense_date          DATE NOT NULL,
  department            VARCHAR(255) NOT NULL,
  expense_title         VARCHAR(255) NOT NULL,
  expense_category      VARCHAR(50) NOT NULL,          -- Travel|Meals|Office Supplies|Entertainment|Medical|Other
  expense_description   TEXT,
  amount                DECIMAL(10,2) NOT NULL,
  status                VARCHAR(20) DEFAULT 'draft',   -- draft|submitted|approved|rejected
  employee_id           INTEGER REFERENCES users(id),
  employee_name         VARCHAR(255) NOT NULL,         -- denormalized for history
  employee_user_id_ref  VARCHAR(100),
  employee_signature_url VARCHAR(500),
  director_id           INTEGER REFERENCES users(id),
  director_signature_url VARCHAR(500),
  approval_date         TIMESTAMP,
  rejection_reason      TEXT,
  created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5001
NODE_ENV=development

# SQLite (default)
DB_DIALECT=sqlite
DB_STORAGE=./database.sqlite

# PostgreSQL (optional)
# DB_DIALECT=postgres
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=expense_voucher_db
# DB_USER=postgres
# DB_PASSWORD=yourpassword

JWT_SECRET=your_long_random_secret_here
JWT_EXPIRES_IN=7d

UPLOAD_DIR=uploads
MAX_FILE_SIZE=5242880    # 5MB in bytes

FRONTEND_URL=http://localhost:5173
```

> **macOS Note:** Port 5000 is reserved by AirPlay Receiver on macOS Monterey+. The default port is set to **5001** to avoid this conflict.

### Frontend (`frontend/.env`)

```env
VITE_API_URL=/api        # Uses Vite proxy in development
```

## Using PostgreSQL

1. Create the database:
   ```sql
   CREATE DATABASE expense_voucher_db;
   ```

2. Update `backend/.env`:
   ```env
   DB_DIALECT=postgres
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=expense_voucher_db
   DB_USER=postgres
   DB_PASSWORD=yourpassword
   ```

3. Run migrations (auto-sync on start) and seeder:
   ```bash
   npm run seed
   ```

## Project Structure

```
expense-voucher-assignment/
├── backend/
│   ├── src/
│   │   ├── config/       # Database config
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/   # Auth, upload, error handling
│   │   ├── models/       # Sequelize models
│   │   ├── routes/       # Express routes
│   │   └── seeders/      # Demo data seeder
│   ├── uploads/          # Uploaded signature images
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/   # Shared UI components
│   │   ├── context/      # AuthContext
│   │   ├── pages/        # Pages by role (employee/director/accounts)
│   │   └── services/     # Axios API client
│   ├── .env.example
│   └── vite.config.js
└── README.md
```

## Business Rules

1. Voucher numbers are auto-generated: `EXP-YYYY-NNNNN` (e.g., `EXP-2024-00001`)
2. All new vouchers start as **Draft**
3. Employees can only edit/delete **Draft** vouchers
4. Employee signature is **required** before submission
5. Director signature is **required** before approval
6. Rejection **reason** is mandatory when rejecting
7. Employees can only view their **own** vouchers
8. Directors and Accounts Team can view **all** vouchers
9. Once submitted, vouchers become **read-only** for employees
10. Approved and rejected vouchers are **immutable**
