import { formatCurrency } from '../constants/categories.js';

export function SummaryCards({ summary, loading }) {
  const totalSpent = summary?.totalSpent ?? 0;
  const monthlyBudget = summary?.monthlyBudget ?? 0;
  const remaining = summary?.remaining ?? 0;
  const percentUsed = summary?.percentUsed ?? 0;
  const transactionCount = summary?.transactionCount ?? 0;
  const isOver = summary?.isOverBudget ?? false;
  const isNear = !isOver && percentUsed >= 80;

  const progressWidth = Math.min(Math.max(percentUsed, 0), 100);
  const progressTone = isOver ? 'danger' : isNear ? 'warning' : 'ok';

  return (
    <section className="summary-grid" aria-label="Monthly summary">
      <article className="card stat-card">
        <span className="stat-label">Total Spent</span>
        <strong className="stat-value tabular">
          {loading && !summary ? '—' : formatCurrency(totalSpent)}
        </strong>
        <span className="stat-meta">
          {monthlyBudget > 0 ? `${percentUsed}% of monthly budget` : 'No monthly budget set'}
        </span>
      </article>

      <article className="card stat-card">
        <span className="stat-label">Monthly Budget</span>
        <strong className="stat-value tabular">
          {loading && !summary ? '—' : formatCurrency(monthlyBudget)}
        </strong>
        <div className="progress-track" aria-hidden="true">
          <div
            className={`progress-fill progress-${progressTone}`}
            style={{ width: `${progressWidth}%` }}
          />
        </div>
      </article>

      <article className="card stat-card">
        <span className="stat-label">{isOver ? 'Over Budget By' : 'Remaining'}</span>
        <strong
          className={`stat-value tabular ${isOver ? 'text-danger' : 'text-success'}`}
        >
          {loading && !summary ? '—' : formatCurrency(Math.abs(remaining))}
        </strong>
        <span className="stat-meta">
          {isOver ? 'Consider pausing non-essential spend' : 'Available for this month'}
        </span>
      </article>

      <article className="card stat-card">
        <span className="stat-label">Transactions</span>
        <strong className="stat-value tabular">
          {loading && !summary ? '—' : transactionCount}
        </strong>
        <span className="stat-meta">
          {transactionCount === 1 ? '1 expense recorded' : `${transactionCount} expenses recorded`}
        </span>
      </article>
    </section>
  );
}
