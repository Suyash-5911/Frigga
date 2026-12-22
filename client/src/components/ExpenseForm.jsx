import { useEffect, useState } from 'react';
import { CATEGORIES, getTodayInputDate } from '../constants/categories.js';

function buildInitialState(editingExpense) {
  if (editingExpense) {
    return {
      title: editingExpense.title || '',
      amount: String(editingExpense.amount ?? ''),
      category: editingExpense.category || CATEGORIES[0],
      date: editingExpense.date ? String(editingExpense.date).slice(0, 10) : getTodayInputDate(),
      notes: editingExpense.notes || '',
    };
  }
  return {
    title: '',
    amount: '',
    category: CATEGORIES[0],
    date: getTodayInputDate(),
    notes: '',
  };
}

export function ExpenseForm({ editingExpense, onSubmit, onCancelEdit, submitting }) {
  const [form, setForm] = useState(() => buildInitialState(editingExpense));
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(buildInitialState(editingExpense));
    setError('');
  }, [editingExpense]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const title = form.title.trim();
    const amount = Number(form.amount);

    if (!title) {
      setError('Please enter an expense title.');
      return;
    }
    if (title.length > 80) {
      setError('Title cannot exceed 80 characters.');
      return;
    }
    if (!form.amount || !Number.isFinite(amount) || amount <= 0) {
      setError('Please enter an amount greater than 0.');
      return;
    }
    if (!form.date) {
      setError('Please select a date.');
      return;
    }
    if (form.notes.trim().length > 300) {
      setError('Notes cannot exceed 300 characters.');
      return;
    }

    setError('');
    try {
      await onSubmit({
        title,
        amount,
        category: form.category,
        date: form.date,
        notes: form.notes.trim(),
      });
      if (!editingExpense) {
        setForm(buildInitialState(null));
      }
    } catch (err) {
      setError(err.message || 'Unable to save expense.');
    }
  };

  return (
    <section className="card panel" aria-label={editingExpense ? 'Edit expense' : 'Add expense'}>
      <div className="panel-header">
        <h2 className="panel-title">{editingExpense ? 'Edit Expense' : 'Add Expense'}</h2>
        {editingExpense && (
          <button type="button" className="btn-link" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>

      <form className="form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <div className="field">
          <label htmlFor="expense-title">Title</label>
          <input
            id="expense-title"
            type="text"
            placeholder="e.g., Weekly groceries"
            maxLength={80}
            value={form.title}
            onChange={handleChange('title')}
            required
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="expense-amount">Amount (₹)</label>
            <input
              id="expense-amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={handleChange('amount')}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="expense-date">Date</label>
            <input
              id="expense-date"
              type="date"
              value={form.date}
              onChange={handleChange('date')}
              required
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="expense-category">Category</label>
          <select
            id="expense-category"
            value={form.category}
            onChange={handleChange('category')}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="expense-notes">
            Notes <span className="optional">(optional)</span>
          </label>
          <textarea
            id="expense-notes"
            rows="2"
            maxLength={300}
            placeholder="Short description or store name"
            value={form.notes}
            onChange={handleChange('notes')}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
          {submitting
            ? 'Saving...'
            : editingExpense
              ? 'Save Changes'
              : 'Add Expense'}
        </button>
      </form>
    </section>
  );
}
