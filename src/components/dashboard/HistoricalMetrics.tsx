
import { useState } from "react";
import HistoricalCpuChart from "../charts/HistoricalCpuChart";
import { fetchHistoricalMetrics } from "../../services/metricApi";

type TimeRange = "15m" | "1h" | "24h" | "7d";

const ranges: { label: string; value: TimeRange }[] = [
  { label: "15 minutes", value: "15m" },
  { label: "1 hour", value: "1h" },
  { label: "24 hours", value: "24h" },
  { label: "7 days", value: "7d" },
];

export default function HistoricalMetrics() {
  const [range, setRange] = useState<TimeRange>("1h");

  const [result, setResult] =
    useState<Awaited<ReturnType<typeof fetchHistoricalMetrics>> | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadData(selectedRange: TimeRange) {
    setLoading(true);
    setError("");
    setRange(selectedRange);

    try {
      const response = await fetchHistoricalMetrics(selectedRange);
      setResult(response);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="chart-panel historical-panel">
      <h2>Historical CPU Analysis</h2>
      <p>Aggregated time-series data</p>

      <div className="range-selector">
        {ranges.map((item) => (
          <button
            key={item.value}
            className={range === item.value ? "active" : ""}
            disabled={loading}
            onClick={() => loadData(item.value)}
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

          <HistoricalCpuChart data={result.data} />
        </>
      )}
    </section>
  );
}
