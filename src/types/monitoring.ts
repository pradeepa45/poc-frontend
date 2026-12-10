
export type MetricType = "cpu" | "memory" | "disk" | "network";

export interface MetricPoint {
  hostId: string;
  hostName: string;
  metric: MetricType;
  value: number;
  unit: string;
  timestamp: string;
}

export interface MetricBatch {
  streamId: string;
  sequence: number;
  timestamp: string;
  total: number;
  data: MetricPoint[];
}

export interface ChartPoint {
  timestamp: string;
  value: number;
}

export type ConnectionStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected";