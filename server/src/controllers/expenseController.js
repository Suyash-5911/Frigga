import { Expense } from '../models/Expense.js';
import { DEFAULT_MONTHLY_BUDGET, Setting } from '../models/Setting.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  CATEGORIES,
  buildExpenseSummary,
  escapeRegex,
  getMonthRange,
  isValidObjectId,
  validateExpensePayload,
} from '../utils/validation.js';

const SORT_OPTIONS = {
  date_desc: { date: -1, createdAt: -1 },
  date_asc: { date: 1, createdAt: 1 },
  amount_desc: { amount: -1, date: -1 },
  amount_asc: { amount: 1, date: -1 },
};

export async function listExpenses(req, res, next) {
  try {
    const { month, category, search, sort } = req.query;
    const filter = {};

    if (month) {
      const range = getMonthRange(String(month));
      if (!range) {
        throw new AppError(400, 'Month must be in YYYY-MM format');
      }
      filter.date = { $gte: range.start, $lt: range.end };
    }

    if (category && category !== 'All') {
      const normalized = String(category);
      if (!CATEGORIES.includes(normalized)) {
        throw new AppError(400, `Category must be one of: ${CATEGORIES.join(', ')}`);
      }
      filter.category = normalized;
    }

    if (search && String(search).trim()) {
      const pattern = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ title: pattern }, { notes: pattern }];
    }

    const sortSpec = SORT_OPTIONS[String(sort)] || SORT_OPTIONS.date_desc;
    const expenses = await Expense.find(filter).sort(sortSpec);

    res.json({
      expenses,
      count: expenses.length,
    });
  } catch (err) {
    next(err);
  }
}

export async function getExpenseSummary(req, res, next) {
  try {
    const range = getMonthRange(req.query.month ? String(req.query.month) : undefined);
    if (!range) {
      throw new AppError(400, 'Month must be in YYYY-MM format');
    }

    const [expenses, setting] = await Promise.all([
      Expense.find({ date: { $gte: range.start, $lt: range.end } }).select('amount category'),
      Setting.findOne({ key: 'default' }),
    ]);

    const monthlyBudget = setting ? setting.monthlyBudget : DEFAULT_MONTHLY_BUDGET;
    const summary = buildExpenseSummary(expenses, monthlyBudget, range.month);

    res.json(summary);
  } catch (err) {
    next(err);
  }
}

export async function getExpenseById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError(400, 'Invalid expense ID');
    }

    const expense = await Expense.findById(id);
    if (!expense) {
      throw new AppError(404, 'Expense not found');
    }

    res.json(expense);
  } catch (err) {
    next(err);
  }
}

export async function createExpense(req, res, next) {
  try {
    const { errors, data } = validateExpensePayload(req.body);
    if (errors.length > 0) {
      throw new AppError(400, errors[0], errors);
    }

    const expense = await Expense.create(data);
    res.status(201).json(expense);
  } catch (err) {
    next(err);
  }
}

export async function updateExpense(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError(400, 'Invalid expense ID');
    }

    const { errors, data } = validateExpensePayload(req.body, { partial: true });
    if (errors.length > 0) {
      throw new AppError(400, errors[0], errors);
    }

    const expense = await Expense.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!expense) {
      throw new AppError(404, 'Expense not found');
    }

    res.json(expense);
  } catch (err) {
    next(err);
  }
}

export async function deleteExpense(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new AppError(400, 'Invalid expense ID');
    }

    const deleted = await Expense.findByIdAndDelete(id);
    if (!deleted) {
      throw new AppError(404, 'Expense not found');
    }

    res.json({ message: 'Expense deleted', id });
  } catch (err) {
    next(err);
  }
}
