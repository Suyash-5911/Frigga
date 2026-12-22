import { CATEGORIES } from '../constants/categories.js';

export function ExpenseFilters({ filters, onChange, onReset }) {
  const hasFilters = filters.category !== 'All' || filters.search.trim() !== '' || filters.sort !== 'date_desc';

  return (
    <div className="filters-bar">
      <div className="search-wrap">
        <label className="sr-only" htmlFor="filter-search">
          Search expenses
        </label>
        <input
          id="filter-search"
          type="search"
          placeholder="Search title or notes..."
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
        />
      </div>

      <label className="sr-only" htmlFor="filter-category">
        Filter by category
      </label>
      <select
        id="filter-category"
        value={filters.category}
        onChange={(e) => onChange({ category: e.target.value })}
      >
        <option value="All">All categories</option>
        {CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>

      <label className="sr-only" htmlFor="filter-sort">
        Sort expenses
      </label>
      <select
        id="filter-sort"
        value={filters.sort}
        onChange={(e) => onChange({ sort: e.target.value })}
      >
        <option value="date_desc">Newest first</option>
        <option value="date_asc">Oldest first</option>
        <option value="amount_desc">Highest amount</option>
        <option value="amount_asc">Lowest amount</option>
      </select>

      {hasFilters && (
        <button type="button" className="btn-link" onClick={onReset}>
          Clear
        </button>
      )}
    </div>
  );
}
