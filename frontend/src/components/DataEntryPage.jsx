import { useState } from 'react';
import { createDashboardEntry } from '../api/dashboardApi';

function todayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const INT_REGEX = /^\d+$/;
const DECIMAL_REGEX = /^\d+(\.\d+)?$/;
const MAX_INT = 2147483647;

export default function DataEntryPage({ services, onBack, onSaved }) {
  const [serviceId, setServiceId] = useState(
    services.length > 0 ? String(services[0].id) : ''
  );
  const [metricDate, setMetricDate] = useState(todayIsoDate());
  const [status, setStatus] = useState('FIXED');
  const [outagesCount, setOutagesCount] = useState('0');
  const [outageLoss, setOutageLoss] = useState('0');
  const [expenditure, setExpenditure] = useState('');
  const [dailyUsers, setDailyUsers] = useState('');
  const [currentUserCount, setCurrentUserCount] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleIntChange = (setter) => (e) => {
    const raw = e.target.value;
    if (raw === '' || /^\d+$/.test(raw)) {
      setter(raw);
    }
  };

  const handleDecimalChange = (setter) => (e) => {
    const raw = e.target.value;
    if (raw === '' || /^\d*\.?\d*$/.test(raw)) {
      setter(raw);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (
      !serviceId ||
      !metricDate ||
      !status ||
      outagesCount === '' ||
      outageLoss === '' ||
      expenditure === '' ||
      dailyUsers === '' ||
      currentUserCount === ''
    ) {
      setError('Please fill in every required field marked with *.');
      return;
    }

    if (
      !INT_REGEX.test(outagesCount) ||
      !INT_REGEX.test(dailyUsers) ||
      !INT_REGEX.test(currentUserCount) ||
      !DECIMAL_REGEX.test(outageLoss) ||
      !DECIMAL_REGEX.test(expenditure)
    ) {
      setError('Only valid numbers are allowed in numeric fields.');
      return;
    }
    const integerFields = [
      { name: 'Service failures', value: outagesCount },
      { name: 'Daily users', value: dailyUsers },
      { name: 'Current user count', value: currentUserCount },
    ];

    for (const field of integerFields) {
      if (Number(field.value) > MAX_INT) {
        setError(`${field.name} cannot exceed ${MAX_INT}.`);
        return;
      }
    }
    const monetaryFields = [
      { name: 'Failure loss', value: outageLoss },
      { name: 'Costs for the day', value: expenditure },
    ];

    for (const field of monetaryFields) {
      if (Number(field.value) > MAX_INT) {
        setError(`${field.name} cannot exceed ${MAX_INT}.`);
        return;
      }
    }

    const payload = {
      serviceId: Number(serviceId),
      metricDate,
      status,
      outagesCount: Number(outagesCount),
      outageLoss: Number(outageLoss),
      expenditure: Number(expenditure),
      dailyUsers: Number(dailyUsers),
      currentUserCount: Number(currentUserCount),
    };

    setSaving(true);
    try {
      await createDashboardEntry(payload);
      setSuccess('Saved to database! Main dashboard graphs and tables are updated.');
      onSaved();
    } catch (err) {
      setError(err.message || 'Failed to save entry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="entry-topbar">
        <button type="button" className="back-btn" onClick={onBack}>
          ← Back to Dashboard
        </button>
        <h1 className="short-heading">id8nxt</h1>
      </div>

      <div className="entry-card">
        <div className="entry-card-header">
          <h2 className="entry-title">Record Daily Service Data</h2>
          <p className="entry-subtitle">
            All fields marked with <span className="required-star">*</span> are required.
            Numeric fields accept digits only. Changes are saved only when you click Save.
          </p>
        </div>

        <form className="entry-form" onSubmit={handleSubmit} noValidate>
          <div className="entry-field">
            <label htmlFor="entry-service" className="entry-label">
              Service Name <span className="required-star">*</span>
            </label>
            <select
              id="entry-service"
              className="entry-input"
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              required
            >
              <option value="">-- Select a service --</option>
              {services.map((svc) => (
                <option key={svc.id} value={String(svc.id)}>
                  Service #{svc.serviceIndex} - {svc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="entry-field">
            <label htmlFor="entry-date" className="entry-label">
              Date <span className="required-star">*</span>
            </label>
            <input
              id="entry-date"
              type="date"
              className="entry-input"
              value={metricDate}
              onChange={(e) => setMetricDate(e.target.value)}
              required
            />
          </div>

          <div className="entry-field">
            <label htmlFor="entry-status" className="entry-label">
              Status <span className="required-star">*</span>
            </label>
            <select
              id="entry-status"
              className="entry-input"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              required
            >
              <option value="FIXED">Fixed / Operational</option>
              <option value="UNDER_MAINTENANCE">Under Maintenance</option>
              <option value="ACTIVE">Active Issue</option>
            </select>
          </div>

          <div className="entry-field">
            <label htmlFor="entry-outages" className="entry-label">
              Service Failure (Outages Count) <span className="required-star">*</span>
            </label>
            <input
              id="entry-outages"
              type="text"
              inputMode="numeric"
              className="entry-input"
              placeholder="0 if no failures"
              value={outagesCount}
              onChange={handleIntChange(setOutagesCount)}
              required
            />
          </div>

          <div className="entry-field">
            <label htmlFor="entry-loss" className="entry-label">
              Failure Loss (₹) <span className="required-star">*</span>
            </label>
            <input
              id="entry-loss"
              type="text"
              inputMode="decimal"
              className="entry-input"
              placeholder="0.00 if none"
              value={outageLoss}
              onChange={handleDecimalChange(setOutageLoss)}
              required
            />
          </div>

          <div className="entry-field">
            <label htmlFor="entry-expenditure" className="entry-label">
              Costs for the Day (₹) <span className="required-star">*</span>
            </label>
            <input
              id="entry-expenditure"
              type="text"
              inputMode="decimal"
              className="entry-input"
              placeholder="e.g. 450.00"
              value={expenditure}
              onChange={handleDecimalChange(setExpenditure)}
              required
            />
          </div>

          <div className="entry-field">
            <label htmlFor="entry-daily-users" className="entry-label">
              Daily Users <span className="required-star">*</span>
            </label>
            <input
              id="entry-daily-users"
              type="text"
              inputMode="numeric"
              className="entry-input"
              placeholder="e.g. 1500"
              value={dailyUsers}
              onChange={handleIntChange(setDailyUsers)}
              required
            />
          </div>

          <div className="entry-field">
            <label htmlFor="entry-current-users" className="entry-label">
              Current User Count <span className="required-star">*</span>
            </label>
            <input
              id="entry-current-users"
              type="text"
              inputMode="numeric"
              className="entry-input"
              placeholder="e.g. 950"
              value={currentUserCount}
              onChange={handleIntChange(setCurrentUserCount)}
              required
            />
          </div>

          {error && <div className="entry-feedback entry-error">{error}</div>}
          {success && <div className="entry-feedback entry-success">{success}</div>}

          <div className="entry-actions">
            <button type="button" className="back-btn" onClick={onBack}>
              Back to Dashboard
            </button>
            <button type="submit" className="save-btn" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
