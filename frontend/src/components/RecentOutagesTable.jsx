const STATUS_META = {
  FIXED: { label: 'Fixed', className: 'status-fixed' },
  UNDER_MAINTENANCE: { label: 'Under Maintenance', className: 'status-maintenance' },
  ACTIVE: { label: 'Active', className: 'status-active' },
};

function formatOutageTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function RecentOutagesTable({ outages, loading, error }) {
  return (
    <section className="outages-panel" aria-label="Recent outages">
      <div className="cube-header">
        <span className="cube-title">Recent Outages</span>
        <span className="cube-subtitle">Latest incidents</span>
      </div>

      <div className="outages-table-wrap">
        {loading && outages.length === 0 && (
          <div className="cube-state">Loading recent outages...</div>
        )}

        {error && <div className="cube-state cube-error">Unable to load outages</div>}

        {!loading && !error && outages.length === 0 && (
          <div className="cube-state">No outages recorded.</div>
        )}

        {!error && outages.length > 0 && (
          <table className="outages-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Time</th>
                <th>Loss</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {outages.map((o) => {
                const meta = STATUS_META[o.status] || {
                  label: o.status || 'Fixed',
                  className: 'status-fixed',
                };
                return (
                  <tr key={o.id}>
                    <td className="outage-service">
                      S{o.serviceIndex} · {o.serviceName}
                    </td>
                    <td className="outage-time">{formatOutageTime(o.outageTime)}</td>
                    <td className="outage-loss">
                      {o.approximateLossUsd != null
                        ? `₹${Number(o.approximateLossUsd).toFixed(2)}`
                        : '—'}
                    </td>
                    <td>
                      <span className={`status-badge ${meta.className}`}>
                        {meta.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
