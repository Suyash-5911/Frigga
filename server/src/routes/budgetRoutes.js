import { Router } from 'express';
import { getBudget, updateBudget } from '../controllers/budgetController.js';

const router = Router();

router.get('/', getBudget);
router.put('/', updateBudget);

export default router;
