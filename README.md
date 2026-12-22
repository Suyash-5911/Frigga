# PocketLedger — Personal Expense & Budget Tracker

A simple, maintainable **MERN** stack (MongoDB, Express.js, React.js, Node.js) web application for recording daily expenses, tracking spending against a monthly budget, and visualizing category breakdowns.

## Problem Statement

Small daily purchases (coffee, commute rides, snacks, subscriptions) add up quickly and are easy to lose track of in spreadsheets or notes apps. **PocketLedger** provides a lightweight single-page dashboard to capture expenses quickly, filter and search past spending, and monitor monthly budget health at a glance.

## Features

- **Add, Edit, and Delete Expenses** with title, amount, category, date, and optional notes.
- **Monthly Budget Tracking** with configurable monthly budget persisted in MongoDB, live spent/remaining totals, and a color-coded progress bar (healthy, near limit >= 80%, over budget).
- **Category Breakdown** showing total spent, transaction count, and percentage share per category.
- **Filtering, Search & Sorting** by month (`YYYY-MM`), category, debounced keyword search (title or notes), and sort order (date or amount).
- **Validation & Error Handling** on both client and server (input sanitization, strict date/ObjectId validation, safe regex escaping, centralized JSON error responses, malformed JSON handling, and inline delete confirmation).
- **Responsive UI** that adapts cleanly from desktop to mobile viewports.

## Technologies Used

- **Frontend:** React 18, Vite 6, plain CSS design system (no heavy UI framework)
- **Backend:** Node.js (ES Modules), Express 4, CORS, dotenv
- **Database:** MongoDB with Mongoose 8
- **Testing:** Node.js built-in test runner (`node:test`, `node:assert/strict`) + Supertest

## Application Architecture

```text
Frigga/
├── docker-compose.yml          # Optional local MongoDB 7 container
├── package.json                # Convenience root scripts
├── server/
│   ├── .env.example
│   ├── src/
│   │   ├── app.js              # Express app configuration & middleware
│   │   ├── server.js           # Entry point (DB connection + graceful shutdown)
│   │   ├── seed.js             # Optional sample data seeder
│   │   ├── config/db.js        # Mongoose connection helper
│   │   ├── models/
│   │   │   ├── Expense.js      # Expense schema & indexes
│   │   │   └── Setting.js      # Monthly budget setting schema
│   │   ├── controllers/
│   │   │   ├── expenseController.js
│   │   │   └── budgetController.js
│   │   ├── routes/
│   │   │   ├── expenseRoutes.js
│   │   │   └── budgetRoutes.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js # AppError, 404 handler, centralized errors
│   │   └── utils/
│   │       └── validation.js   # Pure validation, date range, and summary helpers
│   └── tests/
│       ├── validation.test.js  # Unit tests for validation and summary logic
│       └── api.test.js         # HTTP route & error-handling tests (mocked models)
└── client/
    ├── index.html
    ├── vite.config.js          # Proxies /api requests to localhost:5000
    └── src/
        ├── App.jsx             # Top-level state orchestration
        ├── index.css           # Responsive styles and theme tokens
        ├── api/client.js       # Fetch wrapper with consistent error parsing
        ├── constants/categories.js
        └── components/
            ├── Header.jsx
            ├── SummaryCards.jsx
            ├── CategoryBreakdown.jsx
            ├── ExpenseForm.jsx
            ├── ExpenseFilters.jsx
            ├── ExpenseList.jsx
            └── BudgetModal.jsx
```

### REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/expenses` | List expenses (`?month=YYYY-MM&category=...&search=...&sort=...`) |
| `GET` | `/api/expenses/summary` | Monthly totals, budget status, and category breakdown (`?month=YYYY-MM`) |
| `GET` | `/api/expenses/:id` | Fetch a single expense by ID |
| `POST` | `/api/expenses` | Create a new expense |
| `PUT` | `/api/expenses/:id` | Update an existing expense (partial or full) |
| `DELETE` | `/api/expenses/:id` | Delete an expense |
| `GET` | `/api/budget` | Get the current monthly budget |
| `PUT` | `/api/budget` | Update the monthly budget |

## Installation and Execution

### Prerequisites

- **Node.js** v20+ (developed with v24)
- **MongoDB** — choose one option:
  - Local MongoDB service,
  - Docker (`docker compose up -d` using the included `docker-compose.yml`), or
  - A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster connection string.

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd Frigga
npm run install:all
```

### 2. Configure environment variables

```bash
cp server/.env.example server/.env
```

Update `MONGO_URI` in `server/.env` if you are using MongoDB Atlas or a custom port:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/pocketledger
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

### 3. (Optional) Start MongoDB with Docker

```bash
docker compose up -d
```

### 4. (Optional) Seed sample data

```bash
npm run seed
```

To replace existing expenses with fresh sample entries:

```bash
npm run seed -- --reset
```

### 5. Run the backend and frontend

In two separate terminals:

```bash
# Terminal 1: Express API on http://localhost:5000
npm run dev:server

# Terminal 2: React Vite app on http://localhost:5173
npm run dev:client
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://localhost:5000`.

### 6. Production build

```bash
npm run build
```

This generates the optimized static bundle inside `client/dist/`.

## Screenshots / Demonstration

> **TODO before submission:** Add screenshots or a short screen recording (e.g., `docs/dashboard.png` and a Loom/YouTube link) showing:
> 1. Dashboard overview with summary cards and category breakdown.
> 2. Adding/editing an expense with inline validation error feedback.
> 3. Filtering/searching expenses and updating the monthly budget modal.
> 4. Responsive mobile view.

## Testing

Run the automated backend test suite:

```bash
npm test
```

The test suite covers:
- **Unit tests** (`server/tests/validation.test.js`): payload validation, rounding, partial updates, impossible date rejection, budget validation, UTC month range boundaries, ObjectId validation, regex escaping, and summary aggregation.
- **API integration tests** (`server/tests/api.test.js`): `/api/health`, 404 JSON handling, malformed JSON handling, invalid query/body/ID rejection, and CRUD/summary/budget happy paths using mocked Mongoose model methods.

### Known Limitations

- **Single-user scope:** Authentication and multi-user accounts were intentionally omitted to keep the assessment simple and easy to evaluate locally.
- **Single currency:** Amounts are formatted in INR (`₹`) via `client/src/constants/categories.js`.
- **Single global budget target:** The monthly budget setting applies across months rather than storing separate per-month targets.
- **Mocked DB in automated tests:** `server/tests/api.test.js` mocks Mongoose model methods so tests run reliably without a local MongoDB binary; run the app against a live MongoDB instance (or `docker compose up -d`) to verify end-to-end persistence.

## Code0 Usage Experience

> **IMPORTANT — Complete before submitting:** Install the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) and replace the template entries below with your actual development experience, what you independently verified, and the real outcome from using Code0 on this repository.

Suggested 4 activities to run and document with Code0:

### 1. [Activity Title — e.g., Reviewing REST API Validation & Edge Cases]
- **How Code0 helped:** `[Describe the exact prompt/task you gave Code0, e.g., reviewing server/src/utils/validation.js and server/src/controllers/expenseController.js for edge cases.]`
- **What I independently verified:** `[Describe what you checked manually — e.g., tested invalid dates like 2026-02-31, negative amounts, and special regex characters in search.]`
- **Final outcome:** `[Summarize changes made, kept, or rejected and why.]`

### 2. [Activity Title — e.g., Improving Frontend State & Error Handling]
- **How Code0 helped:** `[Describe how you used Code0 on client/src/App.jsx or client/src/components/ExpenseForm.jsx.]`
- **What I independently verified:** `[Describe what you verified in the browser — e.g., stopping the API server, submitting invalid values, editing/deleting items.]`
- **Final outcome:** `[Summarize the result.]`

### 3. [Activity Title — e.g., Expanding Automated Test Coverage]
- **How Code0 helped:** `[Describe how you used Code0 to generate or refine tests in server/tests/.]`
- **What I independently verified:** `[Describe running npm test and checking assertions.]`
- **Final outcome:** `[Summarize added tests and results.]`

### 4. [Activity Title — e.g., Refactoring or Adding a Small Enhancement]
- **How Code0 helped:** `[Describe a small improvement made with Code0, such as CSV export, keyboard Escape handling on BudgetModal, or pagination.]`
- **What I independently verified:** `[Describe manual/automated checks performed.]`
- **Final outcome:** `[Summarize the outcome.]`
