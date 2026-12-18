export default function UnderperformingCube({
  items,
  loading,
  error,
  metricLabel,
  selectedDays,
  onSelectService,
}) {
  const maxDegree = items.length
    ? Math.max(...items.map((item) => item.underperformanceDegree), 1)
    : 1;

  return (
    <aside className="underperforming-cube" aria-label="Underperforming services queue">
      <div className="cube-header">
        <span className="cube-title">Underperforming Queue</span>
        <span className="cube-subtitle">
          {metricLabel} · {selectedDays}d
        </span>
      </div>

      <div className="cube-body">
        {loading && items.length === 0 && (
          <div className="cube-state">Calculating priority queue...</div>
        )}

        {error && (
          <div className="cube-state cube-error">Unable to load queue</div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="cube-state">All services performing well in this window.</div>
        )}

        {!error && items.length > 0 && (
          <ul className="priority-queue">
            {items.map((item) => {
              const barPct = Math.min(100, Math.round((item.underperformanceDegree / maxDegree) * 100));
              const sign = item.percentChange > 0 ? '+' : '';
              return (
                <li key={item.serviceId} className="queue-item">
                  <button
                    type="button"
                    className="queue-item-btn"
                    onClick={() => onSelectService(String(item.serviceId))}
                    title="Focus graph on this service"
                  >
                    <div className="queue-item-top">
                      <span className="queue-priority">#{item.priority}</span>
                      <span className="queue-name">
                        S{item.serviceIndex} · {item.serviceName}
                      </span>
                      <span className="queue-pct">
                        {sign}
                        {item.percentChange.toFixed(1)}%
                      </span>
                    </div>
                    <div className="degree-track">
                      <div
                        className="degree-fill"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
