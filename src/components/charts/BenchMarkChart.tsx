
import { useEffect, useRef, useState } from "react";
import ReactECharts from "echarts-for-react";

import {
  fetchBenchmarkMetrics,
  type RawMetricsResponse,
} from "../../services/metricApi";



import type { MetricType } from "../../types/monitoring";

interface Props {
  hostId: string;
  metric?: MetricType;
}

export default function BenchmarkChart({
  hostId,
  metric = "cpu",
}: Props) {
  const [result, setResult] =
    useState<RawMetricsResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [fetchTime, setFetchTime] = useState<number | null>(null);
  const [renderTime, setRenderTime] = useState<number | null>(null);

  const renderStartedAt = useRef<number | null>(null);
  const renderMeasured = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function loadBenchmark() {
      try {
        setLoading(true);
        setError("");
        setResult(null);
        setFetchTime(null);
        setRenderTime(null);

        renderMeasured.current = false;

        const startedAt = performance.now();

        const response = await fetchBenchmarkMetrics(
          hostId,
          metric,
          50000
        );

        const elapsed = performance.now() - startedAt;

        if (cancelled) return;

        setFetchTime(elapsed);
        renderStartedAt.current = performance.now();
        setResult(response);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load benchmark data"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBenchmark();

    return () => {
      cancelled = true;
    };
  }, [hostId, metric]);

  const handleChartFinished = () => {
    if (
      renderMeasured.current ||
      renderStartedAt.current === null ||
      !result
    ) {
      return;
    }

    setRenderTime(
      performance.now() - renderStartedAt.current
    );

    renderMeasured.current = true;
  };

  const options = {
    animation: false,

    tooltip: {
      trigger: "axis",
    },

    grid: {
      left: 65,
      right: 30,
      top: 35,
      bottom: 75,
      containLabel: true,
    },

    xAxis: {
      type: "time",
      axisLabel: {
        hideOverlap: true,
      },
    },

    yAxis: {
      type: "value",
      name: metric.toUpperCase(),
      scale: metric === "network",
    },

    dataZoom: [
      {
        type: "inside",
        xAxisIndex: 0,
        zoomOnMouseWheel: true,
        moveOnMouseMove: true,
        filterMode: "none",
      },
      {
        type: "slider",
        xAxisIndex: 0,
        bottom: 15,
        height: 18,
        showDetail: true,
        showDataShadow: false,
      },
    ],

    series: [
      {
        name: metric.toUpperCase(),
        type: "line",
        showSymbol: false,
        sampling: "none",
        progressive: 10000,
        progressiveThreshold: 30000,
        lineStyle: {
          width: 1.5,
          color: "#2563eb",
        },
        data: result?.data.map((point) => [
          Date.parse(point.timestamp),
          point.value,
        ]) ?? [],
      },
    ],
  };

  return (
    <section className="benchmark-section">
      <h2>50,000-Point Rendering Benchmark</h2>

      <p>
        Raw historical readings without server-side aggregation.
      </p>

      {loading && <p>Loading benchmark data...</p>}

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {result && (
        <>
          <section className="chart-panel historical-panel">
            <div className="historical-stats">
                <span>Requested: {result.requestedPoints.toLocaleString()}</span>
                <span>Returned: {result.returnedPoints.toLocaleString()}</span>
                <span>Fetch Time: {fetchTime?.toFixed(2)} ms</span>
                <span>Render Time: {renderTime !== null ? `${renderTime.toFixed(2)} ms` : "Measuring..."}</span>
            </div>
          </section>

          <ReactECharts
            option={options}
            style={{ height: "460px", width: "100%" }}
            notMerge={true}
            lazyUpdate={false}
            onEvents={{
              finished: handleChartFinished,
            }}
          />
        </>
      )}
    </section>
  );
}
