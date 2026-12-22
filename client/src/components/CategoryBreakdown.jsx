import { CATEGORY_COLORS, formatCurrency } from '../constants/categories.js';

export function CategoryBreakdown({ byCategory = [], loading }) {
  return (
    <section className="card panel" aria-label="Spending by category">
      <div className="panel-header">
        <h2 className="panel-title">Category Breakdown</h2>
        <span className="panel-caption">{byCategory.length} active</span>
      </div>

      {loading && byCategory.length === 0 ? (
        <p className="muted-text">Loading summary...</p>
      ) : byCategory.length === 0 ? (
        <p className="muted-text">Add an expense to see how spending breaks down by category.</p>
      ) : (
        <ul className="breakdown-list">
          {byCategory.map((item) => {
            const color = CATEGORY_COLORS[item.category] || '#64748b';
            return (
              <li key={item.category} className="breakdown-item">
                <div className="breakdown-row">
                  <span className="breakdown-name">
                    <span className="dot" style={{ backgroundColor: color }} aria-hidden="true" />
                    {item.category}
                  </span>
                  <span className="breakdown-amount tabular">
                    {formatCurrency(item.total)}{' '}
                    <span className="breakdown-share">{item.share}%</span>
                  </span>
                </div>
                <div className="bar-track" aria-hidden="true">
                  <div
                    className="bar-fill"
                    style={{ width: `${Math.min(item.share, 100)}%`, backgroundColor: color }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
