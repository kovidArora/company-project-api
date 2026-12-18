function ServiceIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="7" rx="2" />
      <rect x="2" y="14" width="20" height="7" rx="2" />
      <circle cx="6.5" cy="6.5" r="1" fill="currentColor" />
      <circle cx="6.5" cy="17.5" r="1" fill="currentColor" />
    </svg>
  );
}

function BoltIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function AlertTriangleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

export default function KpiBoxesGrid({ kpis, selectedDays, loading }) {
  const formatRupee = (val) =>
    `₹${Number(val ?? 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const cards = [
    {
      label: 'Total Services',
      value: kpis ? Number(kpis.totalServices).toLocaleString('en-IN') : '—',
      sub: 'Registered services',
      iconClass: 'icon-blue',
      icon: <ServiceIcon />,
    },
    {
      label: 'Outages Today',
      value: kpis ? Number(kpis.outagesToday).toLocaleString('en-IN') : '—',
      sub: 'Latest recorded day',
      iconClass: 'icon-red',
      icon: <BoltIcon />,
    },
    {
      label: `Outages (${selectedDays}d)`,
      value: kpis ? Number(kpis.outagesInRange).toLocaleString('en-IN') : '—',
      sub: `${selectedDays}-day total`,
      iconClass: 'icon-orange',
      icon: <AlertTriangleIcon />,
    },
    {
      label: `Expenditure (${selectedDays}d)`,
      value: kpis ? formatRupee(kpis.expenditureInRange) : '—',
      sub: `${selectedDays}-day total`,
      iconClass: 'icon-gold',
      icon: <span className="rupee-glyph">₹</span>,
    },
  ];

  return (
    <section className="kpi-row" aria-label="Dashboard key metrics">
      {cards.map((card) => (
        <div key={card.label} className="kpi-box">
          <div className={`kpi-icon ${card.iconClass}`} aria-hidden="true">
            {card.icon}
          </div>
          <div className="kpi-text">
            <div className="kpi-label">{card.label}</div>
            <div className="kpi-value">{loading && !kpis ? '...' : card.value}</div>
            <div className="kpi-sub">{card.sub}</div>
          </div>
        </div>
      ))}
    </section>
  );
}
