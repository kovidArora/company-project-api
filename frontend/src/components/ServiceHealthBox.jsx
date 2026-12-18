const HEALTH_STATUS_META = {
  ACTIVE: { label: 'Active Issue', className: 'status-active' },
  UNDER_MAINTENANCE: { label: 'Maintenance', className: 'status-maintenance' },
  HEALTHY: { label: 'Healthy', className: 'status-fixed' },
};

export default function ServiceHealthBox({
  services,
  loading,
  error,
  onSelectService,
}) {
  return (
    <aside className="service-health-box" aria-label="Service health status">
      <div className="cube-header">
        <span className="cube-title">Service Health</span>
        <span className="cube-subtitle">Issues prioritized at top</span>
      </div>

      <div className="cube-body">
        {loading && services.length === 0 && (
          <div className="cube-state">Loading service health...</div>
        )}

        {error && <div className="cube-state cube-error">Unable to load health</div>}

        {!error && services.length > 0 && (
          <ul className="health-list">
            {services.map((svc) => {
              const meta = HEALTH_STATUS_META[svc.currentStatus] || HEALTH_STATUS_META.HEALTHY;
              const issueSummary =
                svc.activeIssuesCount > 0
                  ? `${svc.activeIssuesCount} active`
                  : svc.maintenanceIssuesCount > 0
                    ? `${svc.maintenanceIssuesCount} maintenance`
                    : 'No open issues';

              return (
                <li key={svc.serviceId} className="health-item">
                  <button
                    type="button"
                    className="health-item-btn"
                    onClick={() => onSelectService(String(svc.serviceId))}
                    title="Focus graph on this service"
                  >
                    <div className="health-left">
                      <span className="health-name">
                        S{svc.serviceIndex} · {svc.serviceName}
                      </span>
                      <span className="health-sub">{issueSummary}</span>
                    </div>
                    <span className={`status-badge ${meta.className}`}>
                      {meta.label}
                    </span>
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
