import { Router } from 'express';
import {
  createExpense,
  deleteExpense,
  getExpenseById,
  getExpenseSummary,
  listExpenses,
  updateExpense,
} from '../controllers/expenseController.js';

const router = Router();

// Register static route before /:id so "summary" is never parsed as an ID.
router.get('/summary', getExpenseSummary);
router.get('/', listExpenses);
router.post('/', createExpense);
router.get('/:id', getExpenseById);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

export default router;
