
import { useEffect, useState } from "react";
import HistoricalCpuChart from "../charts/HistoricalCpuChart";
import { fetchHistoricalMetrics } from "../../services/metricApi";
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

export default function HistoricalMetrics({ hostId }: Props) {
  const [range, setRange] = useState<TimeRange>("1h");
  const [metric, setMetric] = useState<MetricType>("cpu");

  const [result, setResult] =
    useState<Awaited<ReturnType<typeof fetchHistoricalMetrics>> | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const response = await fetchHistoricalMetrics(
          range,
          hostId,
          metric
        );

        if (!cancelled) {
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

  return (
    <section className="chart-panel historical-panel">
      <h2>Historical Metrics Analysis</h2>
      <p>
        Host: {hostId} | Metric: {metric.toUpperCase()}
      </p>

      <div className="metric-selector">
        {metrics.map((item) => (
          <button
            key={item.value}
            className={metric === item.value ? "active" : ""}
            onClick={() => setMetric(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="range-selector">
        {ranges.map((item) => (
          <button
            key={item.value}
            className={range === item.value ? "active" : ""}
            onClick={() => setRange(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && <p>Loading historical data...</p>}
      {error && <p role="alert">{error}</p>}

      {result && !loading && (
        <>
          <div className="historical-stats">
            <span>Requested: {result.requestedPoints}</span>
            <span>Returned: {result.returnedPoints}</span>
            <span>Processing: {result.processingTimeMs} ms</span>
          </div>

          <HistoricalCpuChart data={result.data} metric={metric} />
        </>
      )}
    </section>
  );
}
