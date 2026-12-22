const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.details?.length > 0
        ? data.details.join(' ')
        : data?.error || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export function fetchExpenses({ month, category, search, sort }) {
  const params = new URLSearchParams();
  if (month) params.set('month', month);
  if (category && category !== 'All') params.set('category', category);
  if (search && search.trim()) params.set('search', search.trim());
  if (sort) params.set('sort', sort);
  return request(`/expenses?${params.toString()}`);
}

export function fetchSummary(month) {
  const params = new URLSearchParams();
  if (month) params.set('month', month);
  return request(`/expenses/summary?${params.toString()}`);
}

export function createExpense(payload) {
  return request('/expenses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateExpense(id, payload) {
  return request(`/expenses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteExpense(id) {
  return request(`/expenses/${id}`, {
    method: 'DELETE',
  });
}

export function updateBudget(monthlyBudget) {
  return request('/budget', {
    method: 'PUT',
    body: JSON.stringify({ monthlyBudget }),
  });
}
