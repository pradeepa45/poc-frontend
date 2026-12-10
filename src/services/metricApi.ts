import type { MetricType } from "../types/monitoring";
import { backendUrl } from "../utils/backendUrl";

export interface AggregatedMetricPoint {
  timestamp: string;
  min: number;
  max: number;
  avg: number;
}

export interface HistoricalMetricsResponse {
  hostId: string;
  metric: string;
  requestedPoints: number;
  returnedPoints: number;
  processingTimeMs: number;
  data: AggregatedMetricPoint[];
}


export async function fetchHistoricalMetrics(
  range: "15m" | "1h" | "24h" | "7d",
  hostId: string,
  metricType: MetricType
) {
  const ranges = {
    "15m": { durationMs: 15 * 60 * 1000, points: 900 },
    "1h": { durationMs: 60 * 60 * 1000, points: 3600 },
    "24h": { durationMs: 24 * 60 * 60 * 1000, points: 8640 },
    "7d": { durationMs: 7 * 24 * 60 * 60 * 1000, points: 10080 },
  };

  const { durationMs, points } = ranges[range];
  const to = Date.now();
  const from = to - durationMs;

  const params = new URLSearchParams({
    hostId,
    metric: metricType,
    points: String(points),
    maxPoints: "500",
    from: new Date(from).toISOString(),
    to: new Date(to).toISOString(),
  });

  const response = await fetch(
    `${backendUrl()}/api/v1/metrics/query?${params}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch historical metrics");
  }

  return response.json() as Promise<HistoricalMetricsResponse>;
}
