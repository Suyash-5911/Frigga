import { useState } from 'react';
import {
  CATEGORY_COLORS,
  formatCurrency,
  formatDisplayDate,
} from '../constants/categories.js';

export function ExpenseList({
  expenses,
  loading,
  error,
  editingId,
  deletingId,
  onEdit,
  onDelete,
  onRetry,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  if (error) {
    return (
      <div className="state-box state-error" role="alert">
        <p>{error}</p>
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (loading) {
    return <div className="state-box muted-text">Loading expenses...</div>;
  }

  if (expenses.length === 0) {
    return (
      <div className="state-box">
        <p className="empty-title">No expenses found</p>
        <p className="muted-text">
          Add an expense using the form, or clear your active filters.
        </p>
      </div>
    );
  }

  return (
    <ul className="expense-list">
      {expenses.map((expense) => {
        const isEditing = editingId === expense.id;
        const isConfirming = confirmDeleteId === expense.id;
        const isDeleting = deletingId === expense.id;
        const color = CATEGORY_COLORS[expense.category] || '#64748b';

        return (
          <li
            key={expense.id}
            className={`expense-row ${isEditing ? 'is-editing' : ''}`}
          >
            <div className="expense-main">
              <div className="expense-title-line">
                <span className="expense-title">{expense.title}</span>
                <span
                  className="badge"
                  style={{
                    color,
                    backgroundColor: `${color}16`,
                  }}
                >
                  {expense.category}
                </span>
              </div>
              <div className="expense-meta">
                <span>{formatDisplayDate(expense.date)}</span>
                {expense.notes && <span className="expense-notes">• {expense.notes}</span>}
              </div>
            </div>

            <div className="expense-side">
              <strong className="expense-amount tabular">
                {formatCurrency(expense.amount)}
              </strong>

              <div className="expense-actions">
                {isConfirming ? (
                  <>
                    <button
                      type="button"
                      className="btn-action btn-danger"
                      disabled={isDeleting}
                      onClick={async () => {
                        await onDelete(expense.id);
                        setConfirmDeleteId(null);
                      }}
                    >
                      {isDeleting ? 'Deleting...' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      className="btn-action"
                      disabled={isDeleting}
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn-action"
                      onClick={() => onEdit(expense)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-action btn-danger-ghost"
                      onClick={() => setConfirmDeleteId(expense.id)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
