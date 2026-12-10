
import { useEffect, useRef, useState } from "react";
import { socket } from "../services/socket";

import type {
  ChartPoint,
  ConnectionStatus,
  MetricBatch,
  MetricType,
} from "../types/monitoring";

type MetricsState = Record<MetricType, ChartPoint[]>;

const METRICS: MetricType[] = [
  "cpu",
  "memory",
  "disk",
  "network",
];

const MAX_POINTS = 60;
const FLUSH_INTERVAL = 500;

const createEmptyBuffer = (): Record<MetricType, ChartPoint[]> => ({
  cpu: [],
  memory: [],
  disk: [],
  network: [],
});

const createEmptyMetrics = (): MetricsState => ({
  cpu: [],
  memory: [],
  disk: [],
  network: [],
});

export function useMonitoringSocket() {
  const [metrics, setMetrics] =
    useState<MetricsState>(createEmptyMetrics);

  const [status, setStatus] =
    useState<ConnectionStatus>("connecting");

  const [totalReceived, setTotalReceived] = useState(0);
  const [lastSequence, setLastSequence] = useState(0);

  const bufferRef = useRef(createEmptyBuffer());

  useEffect(() => {
    function handleConnect() {
      setStatus("connected");
    }

    function handleDisconnect() {
      setStatus("disconnected");
    }

    function handleBatch(batch: MetricBatch) {
      const groupedMetrics: Record<MetricType, number[]> = {
        cpu: [],
        memory: [],
        disk: [],
        network: [],
      };

      batch.data.forEach((item) => {
        groupedMetrics[item.metric].push(item.value);
      });

      METRICS.forEach((metric) => {
        const values = groupedMetrics[metric];

        if (values.length === 0) return;

        const average =
          values.reduce((sum, value) => sum + value, 0) /
          values.length;

        bufferRef.current[metric].push({
          timestamp: batch.timestamp,
          value: Number(average.toFixed(2)),
        });
      });

      setTotalReceived((previous) => previous + batch.total);
      setLastSequence(batch.sequence);
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("metrics:batch", handleBatch);

    socket.connect();

    const flushTimer = window.setInterval(() => {
      const bufferedData = bufferRef.current;

      const hasData = METRICS.some(
        (metric) => bufferedData[metric].length > 0
      );

      if (!hasData) return;

      bufferRef.current = createEmptyBuffer();

      setMetrics((previous) => {
        const updated = { ...previous };

        METRICS.forEach((metric) => {
          updated[metric] = [
            ...previous[metric],
            ...bufferedData[metric],
          ].slice(-MAX_POINTS);
        });

        return updated;
      });
    }, FLUSH_INTERVAL);

    return () => {
      window.clearInterval(flushTimer);

      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("metrics:batch", handleBatch);

      socket.disconnect();
    };
  }, []);

  return {
    metrics,
    status,
    totalReceived,
    lastSequence,
  };
}
