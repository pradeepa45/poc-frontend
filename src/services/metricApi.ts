import type { MetricType } from "../types/monitoring";
import { backendUrl } from "../utils/backendUrl";


export interface HistoricalMetricPoint {
  timestamp: string;
  value: number;
}

export interface AggregatedMetricPoint {
  timestamp: string;
  min: number;
  max: number;
  avg: number;
}

export interface HistoricalMetricsResponse<T> {
  hostId: string;
  metric: MetricType;
  requestedPoints: number;
  returnedPoints: number;
  data: T[];
}

export interface AggregatedMetricsResponse
  extends HistoricalMetricsResponse<AggregatedMetricPoint> {
  processingTimeMs: number;
  aggregation: string;
}

export interface RawMetricsResponse
  extends HistoricalMetricsResponse<HistoricalMetricPoint> {
  generationTimeMs: number;
}

export async function fetchHistoricalMetrics(
  range: "15m" | "1h" | "24h" | "7d",
  hostId: string,
  metricType: MetricType
) {
  const ranges = {
    "15m": { durationMs: 15 * 60 * 1000, points: 900 * 4 },
    "1h": { durationMs: 60 * 60 * 1000, points: 3600 * 4 },
    "24h": { durationMs: 24 * 60 * 60 * 1000, points: 8640 * 4 },
    "7d": { durationMs: 7 * 24 * 60 * 60 * 1000, points: 10080 * 4 },
  };

  const { durationMs, points } = ranges[range];
  const to = Date.now();
  const from = to - durationMs;

  const params = new URLSearchParams({
    hostId,
    metric: metricType,
    points: String(points),
    maxPoints: "20000",
    from: new Date(from).toISOString(),
    to: new Date(to).toISOString(),
  });

  const response = await fetch(
    `${backendUrl()}/api/v1/metrics/query?${params}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch historical metrics");
  }

  return response.json() as Promise<AggregatedMetricsResponse | RawMetricsResponse>;
}

export async function fetchBenchmarkMetrics(
  hostId: string,
  metricType: MetricType,
  points = 50000
): Promise<RawMetricsResponse> {
  const to = Date.now();
  const from = to - 60 * 60 * 1000;

  const params = new URLSearchParams({
    hostId,
    metric: metricType,
    points: String(points),
    from: new Date(from).toISOString(),
    to: new Date(to).toISOString(),
  });

  const response = await fetch(
    `${backendUrl()}/api/v1/metrics/benchmark?${params}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch benchmark metrics");
  }

  return response.json();
}