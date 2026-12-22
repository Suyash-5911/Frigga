import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExpenseSummary,
  escapeRegex,
  getMonthRange,
  isValidObjectId,
  validateBudgetPayload,
  validateExpensePayload,
} from '../src/utils/validation.js';

describe('validateExpensePayload', () => {
  it('accepts a valid expense and trims/rounds fields', () => {
    const result = validateExpensePayload({
      title: '  Coffee  ',
      amount: 149.999,
      category: 'Food',
      date: '2026-12-10',
      notes: '  Morning latte  ',
    });

    assert.deepEqual(result.errors, []);
    assert.equal(result.data.title, 'Coffee');
    assert.equal(result.data.amount, 150);
    assert.equal(result.data.category, 'Food');
    assert.equal(result.data.notes, 'Morning latte');
    assert.equal(result.data.date.toISOString(), '2026-12-10T00:00:00.000Z');
  });

  it('rejects missing or invalid fields', () => {
    const result = validateExpensePayload({
      title: '   ',
      amount: -50,
      category: 'Crypto',
      date: '2026-02-31',
      notes: 'x'.repeat(301),
    });

    assert.equal(result.errors.length, 5);
  });

  it('supports partial updates and rejects empty partial updates', () => {
    const ok = validateExpensePayload({ amount: '250.5' }, { partial: true });
    assert.deepEqual(ok.errors, []);
    assert.deepEqual(ok.data, { amount: 250.5 });

    const empty = validateExpensePayload({}, { partial: true });
    assert.equal(empty.errors.length, 1);
  });
});

describe('validateBudgetPayload', () => {
  it('accepts zero or positive numbers and rejects negative/non-numeric', () => {
    assert.deepEqual(validateBudgetPayload({ monthlyBudget: 0 }), {
      errors: [],
      data: { monthlyBudget: 0 },
    });
    assert.deepEqual(validateBudgetPayload({ monthlyBudget: '15000.5' }), {
      errors: [],
      data: { monthlyBudget: 15000.5 },
    });
    assert.equal(validateBudgetPayload({ monthlyBudget: -10 }).errors.length, 1);
    assert.equal(validateBudgetPayload({ monthlyBudget: 'abc' }).errors.length, 1);
  });
});

describe('getMonthRange', () => {
  it('computes UTC month boundaries and rejects invalid months', () => {
    const range = getMonthRange('2026-12');
    assert.equal(range.month, '2026-12');
    assert.equal(range.start.toISOString(), '2026-12-01T00:00:00.000Z');
    assert.equal(range.end.toISOString(), '2027-01-01T00:00:00.000Z');

    assert.equal(getMonthRange('2026-13'), null);
    assert.equal(getMonthRange('invalid'), null);
  });
});

describe('helpers', () => {
  it('validates 24-hex Mongo ObjectIds and escapes regex metacharacters', () => {
    assert.equal(isValidObjectId('507f1f77bcf86cd799439011'), true);
    assert.equal(isValidObjectId('not-an-id'), false);
    assert.equal(escapeRegex('coffee (large) + $5?'), 'coffee \\(large\\) \\+ \\$5\\?');
  });
});

describe('buildExpenseSummary', () => {
  it('aggregates totals, budget status, and category shares sorted descending', () => {
    const summary = buildExpenseSummary(
      [
        { amount: 600, category: 'Food' },
        { amount: 400, category: 'Food' },
        { amount: 1500, category: 'Bills' },
      ],
      2000,
      '2026-12'
    );

    assert.equal(summary.totalSpent, 2500);
    assert.equal(summary.monthlyBudget, 2000);
    assert.equal(summary.remaining, -500);
    assert.equal(summary.percentUsed, 125);
    assert.equal(summary.isOverBudget, true);
    assert.equal(summary.transactionCount, 3);
    assert.deepEqual(summary.byCategory, [
      { category: 'Bills', total: 1500, count: 1, share: 60 },
      { category: 'Food', total: 1000, count: 2, share: 40 },
    ]);
  });
});
