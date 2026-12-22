import { useCallback, useEffect, useState } from 'react';
import {
  createExpense,
  deleteExpense,
  fetchExpenses,
  fetchSummary,
  updateBudget,
  updateExpense,
} from './api/client.js';
import { getCurrentMonth } from './constants/categories.js';
import { Header } from './components/Header.jsx';
import { SummaryCards } from './components/SummaryCards.jsx';
import { CategoryBreakdown } from './components/CategoryBreakdown.jsx';
import { ExpenseForm } from './components/ExpenseForm.jsx';
import { ExpenseFilters } from './components/ExpenseFilters.jsx';
import { ExpenseList } from './components/ExpenseList.jsx';
import { BudgetModal } from './components/BudgetModal.jsx';

const DEFAULT_FILTERS = {
  category: 'All',
  search: '',
  sort: 'date_desc',
};

export default function App() {
  const [month, setMonth] = useState(getCurrentMonth);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingExpense, setEditingExpense] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 220);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [expenseRes, summaryRes] = await Promise.all([
        fetchExpenses({
          month,
          category: filters.category,
          search: debouncedSearch,
          sort: filters.sort,
        }),
        fetchSummary(month),
      ]);
      setExpenses(expenseRes.expenses || []);
      setSummary(summaryRes);
    } catch (err) {
      setError(err.message || 'Could not reach the server. Please verify the API is running.');
    } finally {
      setLoading(false);
    }
  }, [month, filters.category, debouncedSearch, filters.sort]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveExpense = async (payload) => {
    setSubmitting(true);
    try {
      if (editingExpense) {
        await updateExpense(editingExpense.id, payload);
        setEditingExpense(null);
        setToast('Expense updated.');
      } else {
        await createExpense(payload);
        setToast('Expense added.');
        const savedMonth = payload.date.slice(0, 7);
        if (savedMonth !== month) {
          setMonth(savedMonth);
          return;
        }
      }
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    setDeletingId(id);
    try {
      await deleteExpense(id);
      if (editingExpense?.id === id) {
        setEditingExpense(null);
      }
      setToast('Expense deleted.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete expense.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaveBudget = async (amount) => {
    await updateBudget(amount);
    setToast('Monthly budget updated.');
    await loadData();
  };

  return (
    <div className="app-shell">
      <Header
        month={month}
        onMonthChange={(nextMonth) => {
          setMonth(nextMonth);
          setEditingExpense(null);
        }}
        onOpenBudget={() => setBudgetModalOpen(true)}
      />

      <main className="container">
        {toast && (
          <div className="toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}

        <SummaryCards summary={summary} loading={loading} />

        <div className="workspace-grid">
          <div className="left-column">
            <ExpenseForm
              editingExpense={editingExpense}
              onSubmit={handleSaveExpense}
              onCancelEdit={() => setEditingExpense(null)}
              submitting={submitting}
            />
            <CategoryBreakdown byCategory={summary?.byCategory} loading={loading} />
          </div>

          <section className="card panel list-panel" aria-label="Expense transactions">
            <div className="panel-header">
              <h2 className="panel-title">Expenses</h2>
              <span className="panel-caption tabular">
                {expenses.length} {expenses.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            <ExpenseFilters
              filters={filters}
              onChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />

            <ExpenseList
              expenses={expenses}
              loading={loading}
              error={error}
              editingId={editingExpense?.id}
              deletingId={deletingId}
              onEdit={setEditingExpense}
              onDelete={handleDeleteExpense}
              onRetry={loadData}
            />
          </section>
        </div>
      </main>

      <BudgetModal
        isOpen={budgetModalOpen}
        currentBudget={summary?.monthlyBudget ?? 25000}
        onSave={handleSaveBudget}
        onClose={() => setBudgetModalOpen(false)}
      />
    </div>
  );
}
