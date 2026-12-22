import { useEffect, useState } from 'react';

export function BudgetModal({ isOpen, currentBudget, onSave, onClose }) {
  const [value, setValue] = useState(String(currentBudget ?? ''));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setValue(String(currentBudget ?? ''));
      setError('');
    }
  }, [isOpen, currentBudget]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const numeric = Number(value);
    if (value === '' || !Number.isFinite(numeric) || numeric < 0) {
      setError('Enter a valid non-negative budget amount.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave(numeric);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update budget.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="budget-modal-title">
      <div className="modal-card">
        <div className="panel-header">
          <h2 id="budget-modal-title" className="panel-title">
            Set Monthly Budget
          </h2>
          <button type="button" className="btn-link" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="field">
            <label htmlFor="budget-input">Monthly Budget Target (₹)</label>
            <input
              id="budget-input"
              type="number"
              min="0"
              step="100"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError('');
              }}
              autoFocus
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
