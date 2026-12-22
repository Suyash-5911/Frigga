import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Expense } from '../src/models/Expense.js';
import { Setting } from '../src/models/Setting.js';

const app = createApp();
const SAMPLE_ID = '507f1f77bcf86cd799439011';

describe('API health and error handling', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.ok(res.body.timestamp);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.match(res.body.error, /Route not found/);
  });

  it('returns 400 for malformed JSON bodies', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .set('Content-Type', 'application/json')
      .send('{bad-json');
    assert.equal(res.status, 400);
    assert.match(res.body.error, /Malformed JSON/);
  });
});

describe('API request validation', () => {
  it('rejects invalid expense creation payload with details', async () => {
    const res = await request(app).post('/api/expenses').send({
      title: '',
      amount: 0,
      category: 'Invalid',
      date: '2026-02-30',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.details.length, 4);
  });

  it('rejects invalid ObjectIds on item endpoints', async () => {
    const [getRes, putRes, delRes] = await Promise.all([
      request(app).get('/api/expenses/abc'),
      request(app).put('/api/expenses/abc').send({ title: 'Updated' }),
      request(app).delete('/api/expenses/abc'),
    ]);
    assert.equal(getRes.status, 400);
    assert.equal(putRes.status, 400);
    assert.equal(delRes.status, 400);
  });

  it('rejects invalid query filters and budget values', async () => {
    const [listRes, summaryRes, budgetRes] = await Promise.all([
      request(app).get('/api/expenses?month=bad&category=Food'),
      request(app).get('/api/expenses/summary?month=2026-13'),
      request(app).put('/api/budget').send({ monthlyBudget: -5 }),
    ]);
    assert.equal(listRes.status, 400);
    assert.equal(summaryRes.status, 400);
    assert.equal(budgetRes.status, 400);
  });
});

describe('API CRUD flows (mocked Mongoose models)', () => {
  it('lists expenses and computes monthly summary', async (t) => {
    const mockExpenses = [
      { id: SAMPLE_ID, title: 'Lunch', amount: 300, category: 'Food', date: '2026-12-05T00:00:00.000Z' },
      { id: '507f1f77bcf86cd799439012', title: 'Cab', amount: 200, category: 'Transport', date: '2026-12-06T00:00:00.000Z' },
    ];

    t.mock.method(Expense, 'find', () => ({
      sort: async () => mockExpenses,
      select: async () => mockExpenses,
    }));
    t.mock.method(Setting, 'findOne', async () => ({ monthlyBudget: 1000 }));

    const listRes = await request(app).get('/api/expenses?month=2026-12&category=Food');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.count, 2);

    const summaryRes = await request(app).get('/api/expenses/summary?month=2026-12');
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryRes.body.totalSpent, 500);
    assert.equal(summaryRes.body.remaining, 500);
    assert.equal(summaryRes.body.percentUsed, 50);
  });

  it('creates, updates, deletes, and handles missing expense', async (t) => {
    const created = {
      id: SAMPLE_ID,
      title: 'Groceries',
      amount: 1200,
      category: 'Food',
      date: '2026-12-10T00:00:00.000Z',
      notes: '',
    };

    t.mock.method(Expense, 'create', async (data) => ({ ...created, ...data, id: SAMPLE_ID }));
    t.mock.method(Expense, 'findByIdAndUpdate', async (_id, data) => ({ ...created, ...data }));
    t.mock.method(Expense, 'findByIdAndDelete', async () => created);
    t.mock.method(Expense, 'findById', async () => null);

    const createRes = await request(app).post('/api/expenses').send({
      title: 'Groceries',
      amount: 1200,
      category: 'Food',
      date: '2026-12-10',
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.id, SAMPLE_ID);

    const updateRes = await request(app).put(`/api/expenses/${SAMPLE_ID}`).send({ amount: 1500 });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.amount, 1500);

    const deleteRes = await request(app).delete(`/api/expenses/${SAMPLE_ID}`);
    assert.equal(deleteRes.status, 200);
    assert.equal(deleteRes.body.id, SAMPLE_ID);

    const missingRes = await request(app).get(`/api/expenses/${SAMPLE_ID}`);
    assert.equal(missingRes.status, 404);
  });

  it('gets and updates the monthly budget', async (t) => {
    t.mock.method(Setting, 'findOne', async () => null);
    t.mock.method(Setting, 'findOneAndUpdate', async (_q, update) => ({
      monthlyBudget: update.monthlyBudget,
    }));

    const getRes = await request(app).get('/api/budget');
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.monthlyBudget, 25000);

    const putRes = await request(app).put('/api/budget').send({ monthlyBudget: 30000 });
    assert.equal(putRes.status, 200);
    assert.equal(putRes.body.monthlyBudget, 30000);
  });
});
