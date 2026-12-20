import { useState } from 'react';
import { createService } from '../api/dashboardApi';

const MAX_SERVICE_NAME_LENGTH = 30;

export default function AddServiceModal({ onClose, onCreated }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmed = name.trim();
    if (!trimmed) {
      setError('Service name is required.');
      return;
    }
    if (trimmed.length > MAX_SERVICE_NAME_LENGTH) {
      setError(`Service name must be ${MAX_SERVICE_NAME_LENGTH} characters or fewer.`);
      return;
    }

    setSaving(true);
    try {
      const created = await createService(trimmed);
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create service.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Add new service">
      <div className="modal-card">
        <div className="modal-header">
          <h2 className="entry-title">Add New Service</h2>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form className="entry-form" onSubmit={handleSubmit} noValidate>
          <div className="entry-field">
            <label htmlFor="new-service-name" className="entry-label">
              Service Name <span className="required-star">*</span>{' '}
              <span className="char-counter">({name.length}/{MAX_SERVICE_NAME_LENGTH})</span>
            </label>
            <input
              id="new-service-name"
              type="text"
              maxLength={MAX_SERVICE_NAME_LENGTH}
              className="entry-input"
              placeholder="e.g. Payment Processor"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, MAX_SERVICE_NAME_LENGTH))}
              autoFocus
              required
            />
          </div>

          {error && <div className="entry-feedback entry-error">{error}</div>}

          <div className="entry-actions">
            <button type="button" className="back-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={saving}>
              {saving ? 'Saving...' : 'Save Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
