import { useCallback, useEffect, useState } from 'react';
import {
  fetchDashboardKpis,
  fetchLast30DaysTrend,
  fetchOutageStatusSummary,
  fetchRecentOutages,
  fetchServiceHealth,
  fetchServices,
  fetchUnderperformingServices,
} from './api/dashboardApi';
import AddServiceModal from './components/AddServiceModal';
import DataEntryPage from './components/DataEntryPage';
import KpiBoxesGrid from './components/KpiBoxesGrid';
import Last30DaysChart, { METRICS } from './components/Last30DaysChart';
import OutageStatusSummaryBox from './components/OutageStatusSummaryBox';
import RecentOutagesTable from './components/RecentOutagesTable';
import ServiceHealthBox from './components/ServiceHealthBox';
import SlidingPillGroup from './components/SlidingPillGroup';
import './App.css';

const RANGE_OPTIONS = [
  { value: 3, label: '3 days' },
  { value: 5, label: '5 days' },
  { value: 7, label: '7 days' },
  { value: 15, label: '15 days' },
  { value: 30, label: '30 days' },
];

const CATEGORY_OPTIONS = METRICS.map((m) => ({
  value: m.key,
  label: m.label,
}));

function App() {
  const [page, setPage] = useState('dashboard');
  const [showAddService, setShowAddService] = useState(false);
  const [services, setServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedDays, setSelectedDays] = useState(30);
  const [selectedMetricKey, setSelectedMetricKey] = useState('totalDailyUsers');

  const [trendData, setTrendData] = useState([]);
  const [underperforming, setUnderperforming] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [recentOutages, setRecentOutages] = useState([]);
  const [outageSummary, setOutageSummary] = useState(null);
  const [serviceHealth, setServiceHealth] = useState([]);

  const [loading, setLoading] = useState(true);
  const [kpisLoading, setKpisLoading] = useState(true);
  const [outagesLoading, setOutagesLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [healthLoading, setHealthLoading] = useState(true);

  const [error, setError] = useState('');
  const [outagesError, setOutagesError] = useState('');
  const [healthError, setHealthError] = useState('');
  const [dismissedPopupKey, setDismissedPopupKey] = useState('');

  const loadServices = useCallback(() => {
    fetchServices()
      .then((list) => {
        if (Array.isArray(list)) {
          setServices(list);
        }
      })
      .catch(() => {
        // Trend fetch below surfaces backend connectivity errors
      });
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const loadTrend = useCallback(() => {
    setLoading(true);
    fetchLast30DaysTrend({ serviceId: selectedServiceId, days: selectedDays })
      .then((data) => {
        setTrendData(Array.isArray(data) ? data : []);
        setError('');
      })
      .catch((err) => {
        setError(err.message || 'Failed to load trend data');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [selectedServiceId, selectedDays]);

  const loadKpis = useCallback(() => {
    setKpisLoading(true);
    fetchDashboardKpis({ serviceId: selectedServiceId, days: selectedDays })
      .then((data) => setKpis(data || null))
      .catch(() => {})
      .finally(() => setKpisLoading(false));
  }, [selectedServiceId, selectedDays]);

  const loadUnderperforming = useCallback(() => {
    fetchUnderperformingServices({ days: selectedDays, metric: selectedMetricKey })
      .then((data) => setUnderperforming(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [selectedDays, selectedMetricKey]);

  const loadRecentOutages = useCallback(() => {
    setOutagesLoading(true);
    fetchRecentOutages({ serviceId: selectedServiceId, limit: 12 })
      .then((data) => {
        setRecentOutages(Array.isArray(data) ? data : []);
        setOutagesError('');
      })
      .catch((err) => setOutagesError(err.message || 'Failed to load outages'))
      .finally(() => setOutagesLoading(false));
  }, [selectedServiceId]);

  const loadOutageSummary = useCallback(() => {
    setSummaryLoading(true);
    fetchOutageStatusSummary({ serviceId: selectedServiceId })
      .then((data) => setOutageSummary(data || null))
      .catch(() => {})
      .finally(() => setSummaryLoading(false));
  }, [selectedServiceId]);

  const loadServiceHealth = useCallback(() => {
    setHealthLoading(true);
    fetchServiceHealth()
      .then((data) => {
        setServiceHealth(Array.isArray(data) ? data : []);
        setHealthError('');
      })
      .catch((err) => setHealthError(err.message || 'Failed to load health'))
      .finally(() => setHealthLoading(false));
  }, []);

  useEffect(() => {
    loadTrend();
    loadKpis();
  }, [loadTrend, loadKpis]);

  useEffect(() => {
    loadUnderperforming();
  }, [loadUnderperforming]);

  useEffect(() => {
    loadRecentOutages();
    loadOutageSummary();
  }, [loadRecentOutages, loadOutageSummary]);

  useEffect(() => {
    loadServiceHealth();
  }, [loadServiceHealth]);

  const handleRefreshAll = useCallback(() => {
    loadServices();
    loadTrend();
    loadKpis();
    loadUnderperforming();
    loadRecentOutages();
    loadOutageSummary();
    loadServiceHealth();
  }, [
    loadServices,
    loadTrend,
    loadKpis,
    loadUnderperforming,
    loadRecentOutages,
    loadOutageSummary,
    loadServiceHealth,
  ]);

  useEffect(() => {
    if (page !== 'dashboard') return undefined;
    const interval = setInterval(() => {
      handleRefreshAll();
    }, 15000);
    return () => clearInterval(interval);
  }, [page, handleRefreshAll]);

  if (page === 'entry') {
    return (
      <DataEntryPage
        services={services}
        onBack={() => setPage('dashboard')}
        onSaved={handleRefreshAll}
      />
    );
  }

  const criticalServices = underperforming.filter(
    (svc) => svc.underperformanceDegree > 50
  );
  const popupKey = `${selectedMetricKey}-${selectedDays}`;
  const showPopup = criticalServices.length > 0 && dismissedPopupKey !== popupKey;
  const anyRefreshing =
    loading || kpisLoading || outagesLoading || summaryLoading || healthLoading;

  return (
    <div className="dashboard-page">
      {showPopup && (
        <div className="critical-popup" role="alert">
          <div className="critical-popup-content">
            <strong>Alert — Services below 50% quality:</strong>
            <div className="critical-chips">
              {criticalServices.map((svc) => (
                <button
                  key={svc.serviceId}
                  type="button"
                  className="critical-chip"
                  onClick={() => setSelectedServiceId(String(svc.serviceId))}
                >
                  S{svc.serviceIndex} · {svc.serviceName} ({svc.percentChange > 0 ? '+' : ''}
                  {svc.percentChange.toFixed(1)}%)
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="critical-close-btn"
            aria-label="Dismiss alert"
            onClick={() => setDismissedPopupKey(popupKey)}
          >
            ×
          </button>
        </div>
      )}

      <header className="top-right-header">
        <h1 className="short-heading">id8nxt</h1>
      </header>

      <div className="controls-header">
        <div className="pill-stacks">
          <SlidingPillGroup
            options={RANGE_OPTIONS}
            value={selectedDays}
            onChange={setSelectedDays}
            ariaLabel="Select date range"
          />
          <SlidingPillGroup
            options={CATEGORY_OPTIONS}
            value={selectedMetricKey}
            onChange={setSelectedMetricKey}
            ariaLabel="Select metric category"
          />
        </div>

        <div className="service-controls">
          <select
            aria-label="Select service"
            className="service-select"
            value={selectedServiceId}
            onChange={(e) => setSelectedServiceId(e.target.value)}
          >
            <option value="">Cumulative (All Services)</option>
            {services.map((svc) => (
              <option key={svc.id} value={String(svc.id)}>
                Service #{svc.serviceIndex} - {svc.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="refresh-btn"
            onClick={handleRefreshAll}
            disabled={anyRefreshing}
          >
            {anyRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>

          <button
            type="button"
            className="add-service-btn"
            onClick={() => setShowAddService(true)}
          >
            + Add Service
          </button>

          <button
            type="button"
            className="add-entry-btn"
            onClick={() => setPage('entry')}
          >
            + Record Data
          </button>
        </div>
      </div>

      <KpiBoxesGrid
        kpis={kpis}
        selectedDays={selectedDays}
        loading={kpisLoading}
      />

      <div className="dashboard-grid">
        <div className="left-column">
          <Last30DaysChart
            data={trendData}
            selectedMetricKey={selectedMetricKey}
            selectedDays={selectedDays}
            loading={loading}
            error={error}
          />

          <RecentOutagesTable
            outages={recentOutages}
            loading={outagesLoading}
            error={outagesError}
          />
        </div>

        <div className="right-column">
          <OutageStatusSummaryBox
            summary={outageSummary}
            loading={summaryLoading}
          />

          <ServiceHealthBox
            services={serviceHealth}
            loading={healthLoading}
            error={healthError}
            onSelectService={setSelectedServiceId}
          />
        </div>
      </div>

      {showAddService && (
        <AddServiceModal
          onClose={() => setShowAddService(false)}
          onCreated={() => {
            handleRefreshAll();
          }}
        />
      )}
    </div>
  );
}

export default App;
