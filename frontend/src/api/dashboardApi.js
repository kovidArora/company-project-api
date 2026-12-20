const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export async function fetchDashboardSummary() {
  const response = await fetch(`${API_BASE_URL}/api/dashboard/summary`);
  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }
  return response.json();
}

export async function fetchServices() {
  const response = await fetch(`${API_BASE_URL}/api/dashboard/services`);
  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }
  return response.json();
}

export async function fetchLast30DaysTrend({ serviceId = '', days = 30 } = {}) {
  const params = new URLSearchParams({ days: String(days) });
  if (serviceId) {
    params.set('serviceId', String(serviceId));
  }
  const response = await fetch(
    `${API_BASE_URL}/api/dashboard/last-30-days?${params.toString()}`
  );
  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }
  return response.json();
}

export async function fetchUnderperformingServices({
  days = 30,
  metric = 'totalDailyUsers',
} = {}) {
  const params = new URLSearchParams({
    days: String(days),
    metric: String(metric),
  });
  const response = await fetch(
    `${API_BASE_URL}/api/dashboard/underperforming?${params.toString()}`
  );
  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }
  return response.json();
}

export async function fetchDashboardKpis({ serviceId = '', days = 30 } = {}) {
  const params = new URLSearchParams({ days: String(days) });
  if (serviceId) {
    params.set('serviceId', String(serviceId));
  }
  const response = await fetch(
    `${API_BASE_URL}/api/dashboard/kpis?${params.toString()}`
  );
  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }
  return response.json();
}

export async function fetchRecentOutages({ serviceId = '', limit = 10 } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (serviceId) {
    params.set('serviceId', String(serviceId));
  }
  const response = await fetch(
    `${API_BASE_URL}/api/dashboard/recent-outages?${params.toString()}`
  );
  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }
  return response.json();
}

export async function fetchOutageStatusSummary({ serviceId = '' } = {}) {
  const params = new URLSearchParams();
  if (serviceId) {
    params.set('serviceId', String(serviceId));
  }
  const qs = params.toString();
  const response = await fetch(
    `${API_BASE_URL}/api/dashboard/outage-status-summary${qs ? `?${qs}` : ''}`
  );
  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }
  return response.json();
}

export async function fetchServiceHealth() {
  const response = await fetch(`${API_BASE_URL}/api/dashboard/service-health`);
  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }
  return response.json();
}

export async function createDashboardEntry(payload) {
  const response = await fetch(`${API_BASE_URL}/api/dashboard/entries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errBody = await response.json().catch(() => null);
    throw new Error(errBody?.message || `Save failed with status ${response.status}`);
  }
  return response.json();
}

export async function createService(name) {
  const response = await fetch(`${API_BASE_URL}/api/dashboard/services`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  if (!response.ok) {
    const errBody = await response.json().catch(() => null);
    throw new Error(errBody?.message || `Failed with status ${response.status}`);
  }
  return response.json();
}
