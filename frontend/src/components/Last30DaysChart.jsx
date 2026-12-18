import { useState } from 'react';

export const METRICS = [
  {
    key: 'totalDailyUsers',
    imputedKey: 'dailyUsersImputed',
    label: 'Daily Users',
    reverseColor: false,
    format: (v) => Number(v).toLocaleString('en-IN'),
    formatTick: (v) => Math.round(v).toLocaleString('en-IN'),
  },
  {
    key: 'totalCurrentUsers',
    imputedKey: 'currentUsersImputed',
    label: 'Current Users',
    reverseColor: false,
    format: (v) => Number(v).toLocaleString('en-IN'),
    formatTick: (v) => Math.round(v).toLocaleString('en-IN'),
  },
  {
    key: 'totalExpenditure',
    imputedKey: 'expenditureImputed',
    label: 'Expenditure (₹)',
    reverseColor: true,
    format: (v) =>
      `₹${Number(v).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    formatTick: (v) => `₹${Math.round(v).toLocaleString('en-IN')}`,
  },
  {
    key: 'totalOutages',
    imputedKey: 'outagesImputed',
    label: 'Outages',
    reverseColor: true,
    format: (v) => Number(v).toLocaleString('en-IN'),
    formatTick: (v) => Math.round(v).toLocaleString('en-IN'),
  },
];

function computeRegressionLine(points) {
  if (points.length < 2) return null;
  const n = points.length;
  let sumX = 0;
  let sumY = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let num = 0;
  let den = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    num += dx * (p.y - meanY);
    den += dx * dx;
  }

  const slope = den === 0 ? 0 : num / den;
  const intercept = meanY - slope * meanX;
  const firstX = points[0].x;
  const lastX = points[n - 1].x;

  return {
    x1: firstX,
    y1: slope * firstX + intercept,
    x2: lastX,
    y2: slope * lastX + intercept,
  };
}

export default function Last30DaysChart({
  data,
  selectedMetricKey,
  selectedDays,
  loading,
  error,
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const metric = METRICS.find((m) => m.key === selectedMetricKey) || METRICS[0];

  const width = 920;
  const height = 260;
  const padLeft = 72;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const values = data.map((d) => Number(d[metric.key] ?? 0));
  const minVal = values.length ? Math.min(...values) : 0;
  const maxVal = values.length ? Math.max(...values) : 1;
  const yMin = minVal === maxVal ? Math.max(0, minVal - 1) : Math.max(0, minVal * 0.9);
  const yMax = minVal === maxVal ? maxVal + 1 : maxVal * 1.05;
  const yRange = yMax - yMin || 1;

  const firstVal = values.length ? values[0] : 0;
  const lastVal = values.length ? values[values.length - 1] : 0;
  const isPositiveTrend = metric.reverseColor
    ? lastVal <= firstVal
    : lastVal >= firstVal;

  const strokeColor = isPositiveTrend ? '#16a34a' : '#dc2626';
  const hoverColor = isPositiveTrend ? '#15803d' : '#b91c1c';

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (data.length - 1)) * plotW;
    const val = Number(d[metric.key] ?? 0);
    const y = padTop + plotH - ((val - yMin) / yRange) * plotH;
    const isImputed = Boolean(d[metric.imputedKey]);
    return { x, y, date: d.date, value: val, isImputed };
  });

  const regression = computeRegressionLine(points);

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const yTicks = [0, 0.5, 1].map((ratio) => {
    const val = yMin + ratio * yRange;
    const y = padTop + plotH - ratio * plotH;
    return { y, label: metric.formatTick(val) };
  });

  const xLabelIndices =
    data.length >= 3
      ? [0, Math.floor((data.length - 1) / 2), data.length - 1]
      : data.map((_, i) => i);

  const hovered = hoveredIndex !== null ? points[hoveredIndex] : null;

  return (
    <section className="graph-rectangle" aria-label="Service usage graph">
      <div className="graph-toolbar">
        <div className="graph-title-group">
          <span className="graph-title">{metric.label} · Last {selectedDays} Days</span>
          <span className="graph-subtitle">
            {data.length > 0
              ? `${data[0].date} to ${data[data.length - 1].date} (${data.length} days)`
              : 'No data'}
          </span>
        </div>
      </div>

      <div className="graph-body">
        {loading && data.length === 0 && (
          <div className="graph-state">Loading data from database...</div>
        )}

        {error && (
          <div className="graph-state graph-error">
            <strong>Backend unreachable:</strong> {error}
          </div>
        )}

        {!error && data.length > 0 && (
          <div className="svg-wrapper">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="none"
              className="trend-svg"
            >
              <defs>
                <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
                </linearGradient>
                <filter id="fuzzyDot" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="2.2" />
                </filter>
              </defs>

              {yTicks.map((tick, idx) => (
                <g key={idx}>
                  <line
                    x1={padLeft}
                    y1={tick.y}
                    x2={width - padRight}
                    y2={tick.y}
                    stroke="#e2e8f0"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padLeft - 10}
                    y={tick.y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#64748b"
                  >
                    {tick.label}
                  </text>
                </g>
              ))}

              <path d={areaPath} fill="url(#trendAreaGrad)" />

              {regression && (
                <line
                  x1={regression.x1}
                  y1={Math.max(padTop, Math.min(padTop + plotH, regression.y1))}
                  x2={regression.x2}
                  y2={Math.max(padTop, Math.min(padTop + plotH, regression.y2))}
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                  strokeDasharray="2 4"
                />
              )}

              <path
                d={linePath}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {points.map((p, idx) => (
                <g key={p.date}>
                  {p.isImputed ? (
                    <>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={hoveredIndex === idx ? 10 : 8.5}
                        fill="rgba(0, 0, 0, 0.32)"
                        filter="url(#fuzzyDot)"
                      />
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={hoveredIndex === idx ? 6.5 : 5}
                        fill="#000000"
                        stroke="#ffffff"
                        strokeWidth="1.2"
                      />
                    </>
                  ) : (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={hoveredIndex === idx ? 5 : 3}
                      fill={hoveredIndex === idx ? hoverColor : strokeColor}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                  )}

                  <rect
                    x={p.x - plotW / Math.max(data.length * 2, 2)}
                    y={padTop}
                    width={plotW / Math.max(data.length, 1)}
                    height={plotH}
                    fill="transparent"
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  />
                </g>
              ))}

              {xLabelIndices.map((idx) => {
                const p = points[idx];
                if (!p) return null;
                return (
                  <text
                    key={p.date}
                    x={p.x}
                    y={height - 10}
                    textAnchor={idx === 0 ? 'start' : idx === data.length - 1 ? 'end' : 'middle'}
                    fontSize="11"
                    fill="#64748b"
                  >
                    {p.date}
                  </text>
                );
              })}
            </svg>

            {hovered && (
              <div className="chart-tooltip">
                <strong>{hovered.date}</strong>: {metric.format(hovered.value)}
                {hovered.isImputed ? ' (imputed from null)' : ''}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
