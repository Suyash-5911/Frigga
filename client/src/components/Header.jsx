import { formatMonthLabel } from '../constants/categories.js';

export function Header({ month, onMonthChange, onOpenBudget }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
              <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">PocketLedger</h1>
            <p className="brand-subtitle">{formatMonthLabel(month)} overview</p>
          </div>
        </div>

        <div className="topbar-actions">
          <label className="sr-only" htmlFor="month-picker">
            Select month
          </label>
          <input
            id="month-picker"
            type="month"
            className="month-input"
            value={month}
            onChange={(e) => e.target.value && onMonthChange(e.target.value)}
          />
          <button type="button" className="btn btn-secondary" onClick={onOpenBudget}>
            Set Budget
          </button>
        </div>
      </div>
    </header>
  );
}
