import { DEFAULT_MONTHLY_BUDGET, Setting } from '../models/Setting.js';
import { AppError } from '../middleware/errorHandler.js';
import { validateBudgetPayload } from '../utils/validation.js';

export async function getBudget(_req, res, next) {
  try {
    const setting = await Setting.findOne({ key: 'default' });
    res.json({
      monthlyBudget: setting ? setting.monthlyBudget : DEFAULT_MONTHLY_BUDGET,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateBudget(req, res, next) {
  try {
    const { errors, data } = validateBudgetPayload(req.body);
    if (errors.length > 0) {
      throw new AppError(400, errors[0], errors);
    }

    const setting = await Setting.findOneAndUpdate(
      { key: 'default' },
      { key: 'default', monthlyBudget: data.monthlyBudget },
      { upsert: true, new: true, runValidators: true }
    );

    res.json({ monthlyBudget: setting.monthlyBudget });
  } catch (err) {
    next(err);
  }
}
