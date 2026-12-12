
import { useEffect, useRef, useState } from "react";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import HistoricalCpuChart from "../charts/HistoricalCpuChart";
import { fetchHistoricalMetrics } from "../../services/metricApi";
import type { AggregatedMetricsResponse } from "../../services/metricApi";
import type { MetricType } from "../../types/monitoring";

type TimeRange = "15m" | "1h" | "24h" | "7d";

interface Props {
  hostId: string;
}

const ranges: { label: string; value: TimeRange }[] = [
  { label: "15 minutes", value: "15m" },
  { label: "1 hour", value: "1h" },
  { label: "24 hours", value: "24h" },
  { label: "7 days", value: "7d" },
];

const metrics: { label: string; value: MetricType }[] = [
  { label: "CPU", value: "cpu" },
  { label: "Memory", value: "memory" },
  { label: "Disk", value: "disk" },
  { label: "Network", value: "network" },
];

const selectorSx = {
  "& .MuiToggleButtonGroup-grouped": {
    margin: 0,
    borderRadius: "7px",
  },
  "& .MuiToggleButtonGroup-grouped:not(:first-of-type)": {
    borderLeft: "1px solid #cbd5e1",
  },
  "& .MuiToggleButton-root": {
    padding: "9px 15px",
    color: "#64748b",
    fontSize: "1rem",
    fontWeight: 400,
    textTransform: "none",
  },
  "& .MuiToggleButton-root.Mui-selected": {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
    color: "#fff",
  },
  "& .MuiToggleButton-root.Mui-selected:hover": {
    backgroundColor: "#1d4ed8",
  },
};

export default function HistoricalMetrics({ hostId }: Props) {
  const [range, setRange] = useState<TimeRange>("1h");
  const [metric, setMetric] = useState<MetricType>("cpu");

  const [fetchTime, setFetchTime] = useState<number | null>(null);
  const [renderTime, setRenderTime] = useState<number | null>(null);

  const renderStartedAt = useRef<number | null>(null);
  const renderMeasured = useRef(false);

  const [result, setResult] =
    useState<AggregatedMetricsResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const startedAt = performance.now();
        const response = await fetchHistoricalMetrics(
          range,
          hostId,
          metric,
        ) as AggregatedMetricsResponse;
        const elapsed = performance.now() - startedAt;

        if (!cancelled) {
          setFetchTime(elapsed);
          setRenderTime(null);
          renderMeasured.current = false;
          renderStartedAt.current = performance.now();
          setResult(response);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [range, hostId, metric]);

  const handleChartFinished = () => {
    if (
      renderMeasured.current ||
      renderStartedAt.current === null
    ) {
      return;
    }

    setRenderTime(
      performance.now() - renderStartedAt.current
    );

    renderMeasured.current = true;
  };

  return (
    <section className="chart-panel historical-panel">
      <h2>Historical Metrics Analysis</h2>
      <p>
        Host: {hostId} | Metric: {metric.toUpperCase()}
      </p>

      <div>
        <ToggleButtonGroup
          className="metric-selector"
          aria-label="Metric"
          exclusive
          value={metric}
          onChange={(_, value: MetricType | null) => {
            if (value !== null) setMetric(value);
          }}
          sx={selectorSx}
        >
          {metrics.map((item) => (
            <ToggleButton
              key={item.value}
              value={item.value}
            >
              {item.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </div>

      <div>
        <ToggleButtonGroup
          className="range-selector"
          aria-label="Time range"
          exclusive
          value={range}
          onChange={(_, value: TimeRange | null) => {
            if (value !== null) setRange(value);
          }}
          sx={selectorSx}
        >
          {ranges.map((item) => (
            <ToggleButton
              key={item.value}
              value={item.value}
            >
              {item.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </div>

      {loading && <p>Loading historical data...</p>}
      {error && <p role="alert">{error}</p>}

      {result && (
        <>
          <div className="historical-stats">
            <span>
              Requested: {result.requestedPoints.toLocaleString()}
            </span>

            <span>
              Returned: {result.returnedPoints.toLocaleString()}
            </span>

            <span>
              Fetch Time: {fetchTime?.toFixed(2) ?? "Measuring..."} ms
            </span>

            <span>
              Render Time: {
                renderTime !== null
                  ? `${renderTime.toFixed(2)} ms`
                  : "Measuring..."
              }
            </span>

            <span>
              Backend Processing: {result.processingTimeMs} ms
            </span>
          </div>

          <HistoricalCpuChart
            data={result.data}
            metric={metric}
            onChartFinished={handleChartFinished}
          />
        </>
      )}
    </section>
  );
}
