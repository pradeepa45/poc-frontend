
import { useEffect, useRef, useState } from "react";
import { socket } from "../services/socket";

import type {
  ChartPoint,
  ConnectionStatus,
  MetricBatch,
} from "../types/monitoring";

const MAX_POINTS = 100;
const FLUSH_INTERVAL = 500;

export function useMonitoringSocket() {
  const [cpuData, setCpuData] = useState<ChartPoint[]>([]);
  const [status, setStatus] =
    useState<ConnectionStatus>("connecting");
  const [totalReceived, setTotalReceived] = useState(0);
  const [lastSequence, setLastSequence] = useState(0);

  // Temporary buffer for incoming chart updates
  const bufferRef = useRef<ChartPoint[]>([]);

  useEffect(() => {
    function handleConnect() {
      setStatus("connected");
    }

    function handleDisconnect() {
      setStatus("disconnected");
    }

    function handleBatch(batch: MetricBatch) {
      const cpuMetrics = batch.data.filter(
        (item) => item.metric === "cpu"
      );

      if (cpuMetrics.length === 0) return;

      // Calculate average CPU across all hosts
      const averageCPU =
        cpuMetrics.reduce((sum, item) => sum + item.value, 0) /
        cpuMetrics.length;

      bufferRef.current.push({
        timestamp: batch.timestamp,
        value: Number(averageCPU.toFixed(2)),
      });

      setTotalReceived((previous) => previous + batch.total);
      setLastSequence(batch.sequence);
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("metrics:batch", handleBatch);

    socket.connect();

    // Flush buffered updates every 500ms
    const flushTimer = window.setInterval(() => {
      if (bufferRef.current.length === 0) return;

      const newPoints = bufferRef.current;
      bufferRef.current = [];

      setCpuData((previous) =>
        [...previous, ...newPoints].slice(-MAX_POINTS)
      );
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
    cpuData,
    status,
    totalReceived,
    lastSequence,
  };
}
