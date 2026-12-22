export const CATEGORIES = [
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Health',
  'Entertainment',
  'Other',
];

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;
const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_REGEX.test(id);
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function getCurrentMonthString(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getMonthRange(monthStr) {
  const month = monthStr || getCurrentMonthString();
  if (!MONTH_REGEX.test(month)) {
    return null;
  }

  const [yearNum, monthNum] = month.split('-').map(Number);
  const start = new Date(Date.UTC(yearNum, monthNum - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(yearNum, monthNum, 1, 0, 0, 0, 0));
  return { month, start, end };
}

function parseDateValue(rawDate) {
  if (typeof rawDate !== 'string' || !rawDate.trim()) {
    return null;
  }

  const trimmed = rawDate.trim();
  const parsed = DATE_ONLY_REGEX.test(trimmed)
    ? new Date(`${trimmed}T00:00:00.000Z`)
    : new Date(trimmed);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  // Reject impossible calendar dates like 2026-02-31
  if (DATE_ONLY_REGEX.test(trimmed)) {
    const isoDate = parsed.toISOString().slice(0, 10);
    if (isoDate !== trimmed) {
      return null;
    }
  }

  return parsed;
}

export function validateExpensePayload(payload, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { errors: ['Request body must be a JSON object'], data };
  }

  if (!partial || Object.hasOwn(payload, 'title')) {
    const title = typeof payload.title === 'string' ? payload.title.trim() : '';
    if (!title) {
      errors.push('Title is required');
    } else if (title.length > 80) {
      errors.push('Title cannot exceed 80 characters');
    } else {
      data.title = title;
    }
  }

  if (!partial || Object.hasOwn(payload, 'amount')) {
    const rawAmount = payload.amount;
    const amount = typeof rawAmount === 'number' ? rawAmount : Number(rawAmount);
    if (rawAmount === '' || rawAmount === null || rawAmount === undefined || !Number.isFinite(amount)) {
      errors.push('Amount must be a valid number');
    } else if (amount <= 0) {
      errors.push('Amount must be greater than 0');
    } else if (amount > 10000000) {
      errors.push('Amount cannot exceed 10,000,000');
    } else {
      data.amount = Math.round(amount * 100) / 100;
    }
  }

  if (!partial || Object.hasOwn(payload, 'category')) {
    const category = typeof payload.category === 'string' ? payload.category.trim() : '';
    if (!CATEGORIES.includes(category)) {
      errors.push(`Category must be one of: ${CATEGORIES.join(', ')}`);
    } else {
      data.category = category;
    }
  }

  if (!partial || Object.hasOwn(payload, 'date')) {
    const date = parseDateValue(payload.date);
    if (!date) {
      errors.push('Date must be a valid date (YYYY-MM-DD)');
    } else {
      data.date = date;
    }
  }

  if (Object.hasOwn(payload, 'notes')) {
    if (payload.notes === null || payload.notes === undefined) {
      data.notes = '';
    } else if (typeof payload.notes !== 'string') {
      errors.push('Notes must be text');
    } else {
      const notes = payload.notes.trim();
      if (notes.length > 300) {
        errors.push('Notes cannot exceed 300 characters');
      } else {
        data.notes = notes;
      }
    }
  } else if (!partial) {
    data.notes = '';
  }

  if (partial && Object.keys(data).length === 0 && errors.length === 0) {
    errors.push('At least one valid field must be provided for update');
  }

  return { errors, data };
}

export function validateBudgetPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { errors: ['Request body must be a JSON object'], data: {} };
  }

  const raw = payload.monthlyBudget;
  const amount = typeof raw === 'number' ? raw : Number(raw);

  if (raw === '' || raw === null || raw === undefined || !Number.isFinite(amount)) {
    errors.push('Monthly budget must be a valid number');
    return { errors, data: {} };
  }

  if (amount < 0) {
    errors.push('Monthly budget cannot be negative');
    return { errors, data: {} };
  }

  if (amount > 100000000) {
    errors.push('Monthly budget cannot exceed 100,000,000');
    return { errors, data: {} };
  }

  return {
    errors,
    data: { monthlyBudget: Math.round(amount * 100) / 100 },
  };
}

export function buildExpenseSummary(expenses, monthlyBudget, month) {
  const categoryTotals = new Map();
  let totalSpent = 0;

  for (const expense of expenses) {
    const amount = Number(expense.amount) || 0;
    totalSpent += amount;
    const current = categoryTotals.get(expense.category) || { total: 0, count: 0 };
    categoryTotals.set(expense.category, {
      total: current.total + amount,
      count: current.count + 1,
    });
  }

  totalSpent = Math.round(totalSpent * 100) / 100;
  const budget = Math.round((Number(monthlyBudget) || 0) * 100) / 100;
  const remaining = Math.round((budget - totalSpent) * 100) / 100;
  const percentUsed = budget > 0 ? Math.round((totalSpent / budget) * 1000) / 10 : 0;

  const byCategory = Array.from(categoryTotals.entries())
    .map(([category, stats]) => {
      const total = Math.round(stats.total * 100) / 100;
      return {
        category,
        total,
        count: stats.count,
        share: totalSpent > 0 ? Math.round((total / totalSpent) * 1000) / 10 : 0,
      };
    })
    .sort((a, b) => b.total - a.total);

  return {
    month,
    totalSpent,
    monthlyBudget: budget,
    remaining,
    percentUsed,
    isOverBudget: budget > 0 && totalSpent > budget,
    transactionCount: expenses.length,
    byCategory,
  };
}
