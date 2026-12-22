import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import { Expense } from './models/Expense.js';
import { DEFAULT_MONTHLY_BUDGET, Setting } from './models/Setting.js';

function daysAgo(days) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - days);
  return date;
}

const SAMPLE_EXPENSES = [
  { title: 'Weekly groceries', amount: 2450, category: 'Food', date: daysAgo(1), notes: 'Fresh vegetables, dairy, and pantry staples' },
  { title: 'Metro card recharge', amount: 800, category: 'Transport', date: daysAgo(2), notes: 'Monthly commute pass' },
  { title: 'Electricity bill', amount: 1850, category: 'Bills', date: daysAgo(3), notes: 'Home utility bill' },
  { title: 'Broadband internet', amount: 999, category: 'Bills', date: daysAgo(4), notes: 'Fiber plan renewal' },
  { title: 'Coffee & lunch with team', amount: 680, category: 'Food', date: daysAgo(5), notes: 'Neighborhood cafe' },
  { title: 'Running shoes', amount: 3499, category: 'Shopping', date: daysAgo(7), notes: 'Replacement training pair' },
  { title: 'Pharmacy essentials', amount: 420, category: 'Health', date: daysAgo(8), notes: 'Vitamins and first-aid items' },
  { title: 'Movie tickets', amount: 560, category: 'Entertainment', date: daysAgo(10), notes: 'Weekend evening show' },
  { title: 'Auto & cab rides', amount: 540, category: 'Transport', date: daysAgo(12), notes: 'Rainy day commute' },
  { title: 'Notebook & pens', amount: 320, category: 'Other', date: daysAgo(14), notes: 'Desk stationery' },
];

async function seed() {
  const shouldReset = process.argv.includes('--reset');
  await connectDB();

  await Setting.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { key: 'default', monthlyBudget: DEFAULT_MONTHLY_BUDGET } },
    { upsert: true }
  );

  if (shouldReset) {
    await Expense.deleteMany({});
    console.log('Cleared existing expenses.');
  }

  const existingCount = await Expense.countDocuments();
  if (existingCount > 0 && !shouldReset) {
    console.log(`Database already has ${existingCount} expenses. Use "npm run seed -- --reset" to replace them.`);
    return;
  }

  await Expense.insertMany(SAMPLE_EXPENSES);
  console.log(`Seeded ${SAMPLE_EXPENSES.length} sample expenses and default budget.`);
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
