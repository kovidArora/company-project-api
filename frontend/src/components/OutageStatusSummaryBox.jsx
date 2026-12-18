export default function OutageStatusSummaryBox({ summary, loading }) {
  return (
    <section className="status-summary-box" aria-label="Cumulative outage status summary">
      <div className="cube-header">
        <span className="cube-title">Cumulative Outage Status</span>
        <span className="cube-subtitle">
          {summary ? `${summary.totalCount} total` : ''}
        </span>
      </div>

      {loading && !summary ? (
        <div className="cube-state">Loading status totals...</div>
      ) : (
        <div className="status-counts-row">
          <div className="status-stat-card stat-active">
            <span className="stat-dot dot-red" />
            <span className="stat-count">{summary?.activeCount ?? 0}</span>
            <span className="stat-label">Active</span>
          </div>

          <div className="status-stat-card stat-maintenance">
            <span className="stat-dot dot-yellow" />
            <span className="stat-count">{summary?.underMaintenanceCount ?? 0}</span>
            <span className="stat-label">Maintenance</span>
          </div>

          <div className="status-stat-card stat-fixed">
            <span className="stat-dot dot-green" />
            <span className="stat-count">{summary?.fixedCount ?? 0}</span>
            <span className="stat-label">Fixed</span>
          </div>
        </div>
      )}
    </section>
  );
}
